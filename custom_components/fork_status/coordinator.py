"""Coordinator for the Fork Status integration."""

from __future__ import annotations

from logging import getLogger
from typing import TYPE_CHECKING

from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import DOMAIN, SCAN_INTERVAL
from .github_client import GitHubAuthError, RepoStatus, async_fetch_repo_status

if TYPE_CHECKING:
    from aiohttp import ClientSession
    from homeassistant.config_entries import ConfigEntry
    from homeassistant.core import HomeAssistant

LOGGER = getLogger(__name__)


def _issue_id(full_name: str) -> str:
    return f"fork_behind_{full_name.replace('/', '_')}"


class ForkStatusDataUpdateCoordinator(DataUpdateCoordinator[dict[str, RepoStatus]]):
    """Fetches every repo's status and keeps Repairs issues in sync with it."""

    config_entry: ConfigEntry

    def __init__(
        self,
        hass: HomeAssistant,
        *,
        org: str,
        github_token: str | None,
        repos: list[str] | None,
        session: ClientSession,
    ) -> None:
        super().__init__(
            hass=hass,
            logger=LOGGER,
            name=DOMAIN,
            update_interval=SCAN_INTERVAL,
        )
        self._org = org
        self._github_token = github_token
        self._repos = repos
        self._session = session
        self._known_issue_ids: set[str] = set()

    async def _async_update_data(self) -> dict[str, RepoStatus]:
        try:
            repos = await async_fetch_repo_status(
                self._session, self._org, self._github_token, self._repos
            )
        except GitHubAuthError as error:
            raise UpdateFailed(str(error)) from error
        except Exception as error:
            raise UpdateFailed(error) from error

        data = {repo.full_name: repo for repo in repos}
        self._sync_repairs(data)
        return data

    def _sync_repairs(self, data: dict[str, RepoStatus]) -> None:
        current_issue_ids: set[str] = set()
        for repo in data.values():
            # 原创仓库（无上游）不产生「落后上游」提醒
            if repo.behind_count is None or repo.behind_count <= 0:
                continue
            issue_id = _issue_id(repo.full_name)
            current_issue_ids.add(issue_id)
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                issue_id,
                is_fixable=False,
                severity=ir.IssueSeverity.WARNING,
                translation_key="fork_behind",
                translation_placeholders={
                    "repo": repo.full_name,
                    "parent": repo.parent_full_name or "",
                    "behind_count": str(repo.behind_count),
                },
                learn_more_url=repo.compare_url,
            )

        for stale_issue_id in self._known_issue_ids - current_issue_ids:
            ir.async_delete_issue(self.hass, DOMAIN, stale_issue_id)

        self._known_issue_ids = current_issue_ids
