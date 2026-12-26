"""Serve the Fork Status card from the integration and register it as a Lovelace resource."""

from __future__ import annotations

import hashlib
import logging
from pathlib import Path
from typing import TYPE_CHECKING, Final

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.components.lovelace.const import LOVELACE_DATA
from homeassistant.components.lovelace.resources import ResourceStorageCollection
from homeassistant.loader import async_get_integration

from .const import DOMAIN

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__name__)

URL_BASE: Final = f"/{DOMAIN}"
FRONTEND_PATH: Final = Path(__file__).parent / "www"
# 卡片文件名带版本号：换名可强制绕过顽固缓存（如 iPad WebKit 忽略 ?v 查询串）
CARD_FILES: Final = ("fork-status-card-v2.js",)

# 只注册一次（每 HA 实例），而非每个 config entry 一次
_REGISTERED = f"{DOMAIN}_frontend_registered"


def _frontend_digest(path: Path) -> str:
    """All frontend assets 的短内容哈希，用于缓存破坏。"""
    if not path.is_dir():
        return "none"
    hasher = hashlib.sha256()
    has_files = False
    for file_path in sorted(path.rglob("*.js")):
        if file_path.is_file():
            has_files = True
            hasher.update(file_path.relative_to(path).as_posix().encode())
            hasher.update(file_path.read_bytes())
    if not has_files:
        return "none"
    return hasher.hexdigest()[:8]


def _frontend_assets_info(path: Path, files: tuple[str, ...]) -> tuple[str, list[str]]:
    """返回内容哈希与存在的入口文件名（在事件循环外执行）。"""
    digest = _frontend_digest(path)
    existing = [filename for filename in files if (path / filename).is_file()]
    return digest, existing


async def async_register_frontend(hass: HomeAssistant) -> None:
    """Serve 卡片并注册为 Lovelace 资源（仅一次）。

    静态资源以 cache_headers=False 提供；资源 URL 带上集成版本 + 前端内容哈希，
    同版本下重新构建也能可靠地破坏浏览器缓存。
    """
    if hass.data.get(_REGISTERED):
        return
    if not {"http", "frontend"} <= hass.config.components:
        _LOGGER.debug("http/frontend 未加载；卡片前端未注册")
        return
    try:
        integration = await async_get_integration(hass, DOMAIN)
        await hass.http.async_register_static_paths(
            [StaticPathConfig(URL_BASE, str(FRONTEND_PATH), cache_headers=False)]
        )

        digest, existing_files = await hass.async_add_executor_job(
            _frontend_assets_info, FRONTEND_PATH, CARD_FILES
        )
        urls: dict[str, str] = {}
        for filename in existing_files:
            base_url = f"{URL_BASE}/{filename}"
            urls[base_url] = f"{base_url}?v={integration.version}-{digest}"

        await _async_register_resources(hass, urls)
    except Exception:
        _LOGGER.exception("Unable to register optional card frontend")
    else:
        hass.data[_REGISTERED] = True


async def _async_register_resources(hass: HomeAssistant, urls: dict[str, str]) -> None:
    """在 storage collection 里注册 URL，YAML 模式则回退到 extra js url。"""
    lovelace = hass.data.get(LOVELACE_DATA)
    resources = lovelace.resources if lovelace is not None else None
    if isinstance(resources, ResourceStorageCollection):
        await resources.async_get_info()
        # 清理本集成旧的、已不在清单里的资源
        for item in list(resources.async_items()):
            base_url = item["url"].partition("?")[0]
            if base_url.startswith(f"{URL_BASE}/") and base_url not in urls:
                await resources.async_delete_item(item["id"])
        existing_by_url = {
            item["url"].partition("?")[0]: item for item in resources.async_items()
        }
        for base_url, versioned_url in urls.items():
            existing = existing_by_url.get(base_url)
            if existing is None:
                await resources.async_create_item(
                    {"url": versioned_url, "res_type": "module"}
                )
            elif (
                existing.get("url") != versioned_url
                or existing.get("type") != "module"
            ):
                await resources.async_update_item(
                    existing["id"], {"url": versioned_url, "res_type": "module"}
                )
    else:
        for url in urls.values():
            add_extra_js_url(hass, url)
