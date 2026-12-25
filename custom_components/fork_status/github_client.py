"""Minimal async GitHub REST client for the Fork Status integration.

Kept free of any Home Assistant imports so it's plainly unit-testable.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from aiohttp import ClientSession

from .const import GITHUB_API_ROOT


class GitHubAuthError(Exception):
    """Raised when the GitHub API rejects the token, or the org/user isn't found."""


@dataclass
class RepoStatus:
    """一个仓库（fork 或原创）的状态。"""

    full_name: str
    is_fork: bool
    parent_full_name: str | None
    behind_count: int | None  # 落后上游的提交数；原创仓库无上游，为 None
    ahead_count: int | None  # 领先上游的提交数；原创仓库无上游，为 None
    compare_url: str | None


def _headers(token: str | None) -> dict[str, str]:
    headers = {"Accept": "application/vnd.github+json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return headers


async def _list_owner_repos(
    session: ClientSession, org: str, token: str | None
) -> list[dict[str, Any]]:
    """List every repo for an org or user.

    GitHub uses separate endpoints for organizations and user accounts with
    no single endpoint that works for both, so this tries /orgs/ first and
    falls back to /users/ -- `org` may be either kind of GitHub account.
    """
    headers = _headers(token)
    for kind in ("orgs", "users"):
        repos: list[dict[str, Any]] = []
        page = 1
        while True:
            resp = await session.get(
                f"{GITHUB_API_ROOT}/{kind}/{org}/repos",
                headers=headers,
                params={"per_page": 100, "page": page},
            )
            if resp.status == 404:
                break  # not this kind of account -- try the other one
            if resp.status == 401:
                raise GitHubAuthError("GitHub rejected the provided token")
            resp.raise_for_status()
            batch = await resp.json()
            repos.extend(batch)
            if len(batch) < 100:
                return repos
            page += 1
        if repos:
            return repos
    raise GitHubAuthError(f"'{org}' is not a reachable GitHub organization or user")


async def async_list_repos(
    session: ClientSession, org: str, token: str | None
) -> list[dict[str, Any]]:
    """列出该账号下的所有仓库（含 fork 与原创），按最后 push 时间降序排列。

    供配置流程展示，让用户勾选要追踪哪些仓库。
    账号不可达或 token 被拒时抛出 GitHubAuthError。
    """
    repos = await _list_owner_repos(session, org, token)
    repos.sort(key=lambda repo: repo.get("pushed_at") or "", reverse=True)
    return repos


async def _repo_detail(
    session: ClientSession, full_name: str, token: str | None
) -> dict[str, Any]:
    resp = await session.get(
        f"{GITHUB_API_ROOT}/repos/{full_name}", headers=_headers(token)
    )
    resp.raise_for_status()
    return await resp.json()


async def _compare_counts(
    session: ClientSession,
    parent_full_name: str,
    fork_owner: str,
    fork_branch: str,
    parent_branch: str,
    token: str | None,
) -> tuple[int, int]:
    """Return (ahead, behind) —— fork 领先/落后上游默认分支的提交数。

    Compare API 语义（compare/{base}...{head}，base=fork、head=上游）：
    - ahead_by = head(上游) 领先 base(fork) = fork 落后上游 = behind
    - behind_by = base(fork) 领先 head(上游) = fork 领先上游 = ahead
    """
    resp = await session.get(
        f"{GITHUB_API_ROOT}/repos/{parent_full_name}/compare/"
        f"{fork_owner}:{fork_branch}...{parent_branch}",
        headers=_headers(token),
    )
    resp.raise_for_status()
    data = await resp.json()
    return data["behind_by"], data["ahead_by"]


async def async_validate_org(
    session: ClientSession, org: str, token: str | None
) -> None:
    """Raise GitHubAuthError if `org` isn't a reachable account or the token is bad."""
    await _list_owner_repos(session, org, token)


async def async_fetch_repo_status(
    session: ClientSession,
    org: str,
    token: str | None,
    selected_repos: list[str] | None = None,
) -> list[RepoStatus]:
    """Fetch status for the selected repos owned by `org`.

    `selected_repos` 为 None 时追踪全部仓库（旧行为）；否则只处理列表中的仓库。
    fork 会计算落后上游的提交数，原创仓库只保留仓库本身的信息。
    """
    repos = await _list_owner_repos(session, org, token)
    results: list[RepoStatus] = []
    for repo in repos:
        full_name = repo["full_name"]
        if selected_repos is not None and full_name not in selected_repos:
            continue
        try:
            detail = await _repo_detail(session, full_name, token)
            parent = detail.get("parent")
            if parent:
                parent_full_name = parent["full_name"]
                fork_owner = full_name.split("/")[0]
                fork_branch = detail["default_branch"]
                parent_branch = parent["default_branch"]
                ahead_count, behind_count = await _compare_counts(
                    session,
                    parent_full_name,
                    fork_owner,
                    fork_branch,
                    parent_branch,
                    token,
                )
                compare_url = (
                    f"https://github.com/{parent_full_name}/compare/"
                    f"{parent_branch}...{fork_owner}:{fork_branch}"
                )
            else:
                parent_full_name = None
                behind_count = None
                ahead_count = None
                compare_url = None
        except Exception:
            # 跳过无法处理的仓库（如 404/403），避免拖垮整体更新
            continue
        results.append(
            RepoStatus(
                full_name=full_name,
                is_fork=bool(parent),
                parent_full_name=parent_full_name,
                behind_count=behind_count,
                ahead_count=ahead_count,
                compare_url=compare_url,
            )
        )
    return results
