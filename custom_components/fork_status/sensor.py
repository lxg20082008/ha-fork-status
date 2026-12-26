"""Sensor platform for Fork Status."""

from __future__ import annotations

import logging
import re
from typing import TYPE_CHECKING

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import Event, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import ATTRIBUTION, CONF_ORG, CONF_REPOS, DOMAIN

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry

    from .coordinator import ForkStatusDataUpdateCoordinator

# 从 github 集成镜像的基础指标：(metric_key, 显示名, 图标)
GITHUB_METRICS: list[tuple[str, str, str, str]] = [
    ("stars", "stars", "mdi:star", "stars"),
    ("forks", "forks", "mdi:source-fork", "forks"),
    ("issues", "open issues", "mdi:alert-circle-outline", "issues"),
    ("pull_requests", "pull requests", "mdi:source-pull", "pull requests"),
]


def _slugify(name: str) -> str:
    """模拟 HA 生成 entity_id 的规则：非字母数字下划线统一换成下划线并小写。"""
    return re.sub(r"[^a-zA-Z0-9_]", "_", name).lower()


def _github_entity_id(full_name: str, metric: str) -> str:
    """按 github 集成实体的命名规则构造 entity_id。"""
    return f"sensor.{_slugify(full_name)}_{metric}"


def _expected_unique_ids(repos: list[str] | None) -> set[str] | None:
    """当前勾选仓库对应的实体 unique_id 集合；None（全量监控）表示不清理。"""
    if repos is None:
        return None
    ids: set[str] = set()
    for full_name in repos:
        slug = full_name.replace("/", "_")
        # 与 ForkStatusSensor / GithubMirrorSensor 的 unique_id 构造公式保持一致
        ids.add(f"fork_status_{slug}")
        for metric, *_ in GITHUB_METRICS:
            ids.add(f"fork_status_{slug}_{metric}")
    return ids


LOGGER = logging.getLogger(__name__)


def _remove_deselected_entities(hass, config_entry) -> None:
    """删除已取消勾选仓库的实体。

    集成原本只增不删：用户取消勾选后重载只更新 coordinator 数据，
    旧实体仍挂在注册表（unavailable），卡片会一直显示这些仓库。
    """
    repos = config_entry.options.get(
        CONF_REPOS, config_entry.data.get(CONF_REPOS)
    )
    expected = _expected_unique_ids(repos)
    if expected is None:
        return
    registry = er.async_get(hass)
    # HA 2026.12：async_entries_for_config_entry 是模块级函数（registry 为第一参数）
    for entity in er.async_entries_for_config_entry(registry, config_entry.entry_id):
        if entity.platform == DOMAIN and entity.unique_id not in expected:
            registry.async_remove(entity.entity_id)


async def async_setup_entry(hass, config_entry, async_add_entities):
    """Set up sensor platform."""
    _remove_deselected_entities(hass, config_entry)
    coordinator: ForkStatusDataUpdateCoordinator = config_entry.runtime_data
    known_repos: set[str] = set()

    def _add_new_entities() -> None:
        new_repos = set(coordinator.data) - known_repos
        if not new_repos:
            return
        known_repos.update(new_repos)
        entities: list[SensorEntity] = []
        for full_name in new_repos:
            repo = coordinator.data[full_name]
            # 只有 fork 才有「落后上游」传感器；所有仓库都有镜像指标
            if repo.is_fork:
                entities.append(ForkStatusSensor(coordinator, full_name))
            for metric, label, icon, unit in GITHUB_METRICS:
                entities.append(
                    GithubMirrorSensor(
                        config_entry,
                        full_name,
                        metric,
                        label,
                        icon,
                        unit,
                        _github_entity_id(full_name, metric),
                    )
                )
        async_add_entities(entities)

    _add_new_entities()
    config_entry.async_on_unload(coordinator.async_add_listener(_add_new_entities))


class ForkStatusSensor(CoordinatorEntity, SensorEntity):
    """Reports how many commits a single fork is behind its upstream parent."""

    coordinator: ForkStatusDataUpdateCoordinator

    _attr_attribution = ATTRIBUTION
    _attr_icon = "mdi:source-fork"
    _attr_native_unit_of_measurement = "commits"
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_has_entity_name = False

    def __init__(
        self, coordinator: ForkStatusDataUpdateCoordinator, full_name: str
    ) -> None:
        super().__init__(coordinator)
        self._full_name = full_name
        self._entry = coordinator.config_entry
        self._attr_unique_id = f"fork_status_{full_name.replace('/', '_')}"
        self._attr_name = f"{full_name} fork status"

    @property
    def device_info(self) -> DeviceInfo:
        """整个集成实例共用一个设备，便于统一分配区域与命名。"""
        return DeviceInfo(
            identifiers={(DOMAIN, self._entry.entry_id)},
            # 设备名保持简洁（如 "GitHub"）：HA 2026 会把设备名无条件拼进
            # friendly_name（DEVICE + ENTITY 两部分），冗长的设备名会让
            # 所有实体的显示名与友好名变得怪异
            name="GitHub",
            manufacturer="GitHub",
        )

    @property
    def available(self) -> bool:
        return super().available and self._full_name in self.coordinator.data

    @property
    def native_value(self) -> int | None:
        repo = self.coordinator.data.get(self._full_name)
        return repo.behind_count if repo else None

    @property
    def extra_state_attributes(self) -> dict[str, str | None]:
        repo = self.coordinator.data.get(self._full_name)
        if not repo:
            return {}
        return {
            "parent": repo.parent_full_name,
            "ahead": repo.ahead_count,
            "compare_url": repo.compare_url,
        }


class GithubMirrorSensor(SensorEntity):
    """镜像 github 集成某个实体的数值（星标/复刻/问题/拉取请求）。"""

    _attr_attribution = ATTRIBUTION
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_has_entity_name = False

    def __init__(
        self,
        config_entry: ConfigEntry,
        full_name: str,
        metric: str,
        label: str,
        icon: str,
        unit: str,
        github_entity_id: str,
    ) -> None:
        self._entry = config_entry
        self._full_name = full_name
        self._metric = metric
        self._github_entity_id = github_entity_id
        self._attr_unique_id = f"fork_status_{full_name.replace('/', '_')}_{metric}"
        self._attr_name = f"{full_name} fork status {label}"
        self._attr_icon = icon
        self._attr_native_unit_of_measurement = unit

    @property
    def device_info(self) -> DeviceInfo:
        """整个集成实例共用一个设备，便于统一分配区域与命名。"""
        return DeviceInfo(
            identifiers={(DOMAIN, self._entry.entry_id)},
            # 设备名保持简洁（如 "GitHub"）：HA 2026 会把设备名无条件拼进
            # friendly_name（DEVICE + ENTITY 两部分），冗长的设备名会让
            # 所有实体的显示名与友好名变得怪异
            name="GitHub",
            manufacturer="GitHub",
        )

    @property
    def available(self) -> bool:
        state = self.hass.states.get(self._github_entity_id)
        return state is not None and state.state not in (
            STATE_UNAVAILABLE,
            STATE_UNKNOWN,
        )

    @property
    def native_value(self) -> int | None:
        state = self.hass.states.get(self._github_entity_id)
        if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            return None
        try:
            return int(float(state.state))
        except ValueError:
            return None

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(
            async_track_state_change_event(
                self.hass, [self._github_entity_id], self._async_github_changed
            )
        )

    @callback
    def _async_github_changed(self, event: Event) -> None:
        self.async_write_ha_state()
