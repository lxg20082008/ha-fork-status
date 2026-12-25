"""Config flow for the Fork Status integration."""

from __future__ import annotations

from logging import getLogger
from typing import Any

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.core import HomeAssistant, callback
import homeassistant.helpers.config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import CONF_GITHUB_TOKEN, CONF_ORG, CONF_REPOS, DOMAIN
from .github_client import GitHubAuthError, async_list_repos

LOGGER = getLogger(__name__)

DATA_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_ORG): str,
        vol.Optional(CONF_GITHUB_TOKEN): str,
    }
)


def _github_repos(hass: HomeAssistant) -> set[str]:
    """收集 HA 内置 github 集成已配置的仓库 full_name。"""
    repos: set[str] = set()
    for entry in hass.config_entries.async_entries("github"):
        subentries = entry.subentries
        if subentries is None:
            continue
        for subentry in subentries.values():
            repo = subentry.data.get("repository")
            if repo:
                repos.add(repo)
    return repos


def _repos_schema(repos: list[dict[str, Any]], default: list[str]) -> vol.Schema:
    options = {repo["full_name"]: repo["full_name"] for repo in repos}
    return vol.Schema(
        {vol.Required(CONF_REPOS, default=default): cv.multi_select(options)}
    )


class ForkStatusConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle a config flow for Fork Status."""

    VERSION = 1

    def __init__(self) -> None:
        self._org = ""
        self._token: str | None = None
        self._repos: list[dict[str, Any]] = []

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        errors: dict[str, str] = {}

        if user_input is not None:
            await self.async_set_unique_id(user_input[CONF_ORG].lower())
            self._abort_if_unique_id_configured()

            session = async_get_clientsession(self.hass)
            try:
                repos = await async_list_repos(
                    session, user_input[CONF_ORG], user_input.get(CONF_GITHUB_TOKEN)
                )
            except GitHubAuthError:
                errors["base"] = "auth"
            else:
                if not repos:
                    errors["base"] = "no_repos"
                else:
                    self._org = user_input[CONF_ORG]
                    self._token = user_input.get(CONF_GITHUB_TOKEN)
                    self._repos = repos
                    return await self.async_step_repos()

        return self.async_show_form(
            step_id="user", data_schema=DATA_SCHEMA, errors=errors
        )

    async def async_step_repos(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        errors: dict[str, str] = {}

        if user_input is not None:
            return self.async_create_entry(
                title=self._org,
                data={
                    CONF_ORG: self._org,
                    CONF_GITHUB_TOKEN: self._token,
                    CONF_REPOS: user_input[CONF_REPOS],
                },
            )

        # 默认勾选 github 集成里已配置的仓库（含原创）；若没有，退回最近 push 的 10 个
        github_repos = _github_repos(self.hass)
        default = [
            repo["full_name"] for repo in self._repos if repo["full_name"] in github_repos
        ]
        if not default:
            default = [repo["full_name"] for repo in self._repos[:10]]

        return self.async_show_form(
            step_id="repos",
            data_schema=_repos_schema(self._repos, default),
            errors=errors,
        )

    @staticmethod
    @callback
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> config_entries.OptionsFlow:
        return ForkStatusOptionsFlow(config_entry)


class ForkStatusOptionsFlow(config_entries.OptionsFlow):
    """Options flow to change which repos are tracked."""

    def __init__(self, config_entry: config_entries.ConfigEntry) -> None:
        self._config_entry = config_entry

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        errors: dict[str, str] = {}

        if user_input is not None:
            return self.async_create_entry(
                title="", data={CONF_REPOS: user_input[CONF_REPOS]}
            )

        session = async_get_clientsession(self.hass)
        org = self._config_entry.data[CONF_ORG]
        token = self._config_entry.data.get(CONF_GITHUB_TOKEN)
        try:
            repos = await async_list_repos(session, org, token)
        except GitHubAuthError:
            errors["base"] = "auth"
            repos = []

        if repos:
            current = self._config_entry.options.get(
                CONF_REPOS, self._config_entry.data.get(CONF_REPOS, [])
            )
            available = {repo["full_name"] for repo in repos}
            default = [name for name in current if name in available]
            data_schema = _repos_schema(repos, default)
        else:
            data_schema = vol.Schema({})

        return self.async_show_form(
            step_id="init", data_schema=data_schema, errors=errors
        )
