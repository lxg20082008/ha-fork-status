"""The Fork Status integration."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING

from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import CONF_GITHUB_TOKEN, CONF_ORG, CONF_REPOS, PLATFORMS
from .coordinator import ForkStatusDataUpdateCoordinator
from .frontend import async_register_frontend

if TYPE_CHECKING:
    from homeassistant import config_entries, core

LOGGER = logging.getLogger(__name__)


def _selected_repos(config_entry: config_entries.ConfigEntry) -> list[str] | None:
    """优先读 options 里的选择，退回初次配置 data 里的选择（旧配置为 None=全量）。"""
    return config_entry.options.get(CONF_REPOS, config_entry.data.get(CONF_REPOS))


async def async_setup_entry(
    hass: core.HomeAssistant,
    config_entry: config_entries.ConfigEntry,
) -> bool:
    """Set up this integration using the UI."""
    await async_register_frontend(hass)

    config_entry.runtime_data = coordinator = ForkStatusDataUpdateCoordinator(
        hass=hass,
        org=config_entry.data[CONF_ORG],
        github_token=config_entry.data.get(CONF_GITHUB_TOKEN),
        repos=_selected_repos(config_entry),
        session=async_get_clientsession(hass),
    )

    await coordinator.async_config_entry_first_refresh()

    await hass.config_entries.async_forward_entry_setups(config_entry, PLATFORMS)

    # 选项（勾选的仓库）变化后重载集成
    config_entry.async_on_unload(
        config_entry.add_update_listener(_async_update_listener)
    )
    return True


async def _async_update_listener(
    hass: core.HomeAssistant, config_entry: config_entries.ConfigEntry
) -> None:
    await hass.config_entries.async_reload(config_entry.entry_id)


async def async_unload_entry(
    hass: core.HomeAssistant,
    config_entry: config_entries.ConfigEntry,
) -> bool:
    """Unload a config entry."""
    return await hass.config_entries.async_unload_platforms(config_entry, PLATFORMS)
