import { LitElement, html, css } from "lit";

/**
 * fork-status-card —— 按集成选定仓库自动列出 fork 同步状态与原创仓库 issues/PR。
 * 原创与 fork 分组、表头对齐，一目了然；badge 为正圆。
 * 交互：单击行 = 实体详情；长按行 = 打开仓库页；长按空白 = 弹「上游更新处理」说明。
 */

const PREFIX = "sensor.";
const BEHIND_SUFFIX = "_fork_status";
const ISSUES_SUFFIX = "_fork_status_open_issues";
const PRS_SUFFIX = "_fork_status_pull_requests";

class ForkStatusCard extends LitElement {
  static get properties() {
    return {
      hass: {},
      _config: {},
      _help: { state: true },
      _confirmUrl: { state: true },
    };
  }

  setConfig(config) {
    this._config = config || {};
  }

  getCardSize() {
    const { forks, originals } = this._rows();
    return (
      (forks.length ? forks.length + 1 : 0) +
      (originals.length ? originals.length + 1 : 0)
    );
  }

  /** 从实体 id 提取仓库 slug。 */
  _slug(eid, suffix) {
    return eid.slice(PREFIX.length, -suffix.length);
  }

  /** 从实体注册表 name（"owner/repo fork status ..."）取仓库全名 owner/repo。
   *  不用 friendly_name：实体挂载设备后 HA 2026 会拼入设备名前缀（如
   *  "Fork Status (lxg20082008) lxg20082008/qweather fork status"），
   *  直接拼 URL 会得到错误地址。 */
  _fullName(entityId) {
    const registry = (this.hass && this.hass.entities) || {};
    const entry = registry[entityId] || {};
    return (entry.name || "").replace(/ fork status.*$/, "");
  }

  /** 收集实体，按 fork / 原创分组。 */
  _rows() {
    const states = (this.hass && this.hass.states) || {};
    const forks = [];
    const originals = [];

    // fork 仓库：有 behind 实体（sensor.<slug>_fork_status）
    const behindEids = Object.keys(states).filter(
      (eid) => eid.startsWith(PREFIX) && eid.endsWith(BEHIND_SUFFIX)
    );
    const forkSlugs = new Set(
      behindEids.map((eid) => this._slug(eid, BEHIND_SUFFIX))
    );

    for (const eid of behindEids) {
      const state = states[eid];
      const name = this._fullName(eid);
      forks.push({
        entityId: eid,
        name,
        url: "https://github.com/" + name,
        ahead:
          state.attributes && state.attributes.ahead != null
            ? Number(state.attributes.ahead)
            : 0,
        behind: Number(state.state),
      });
    }

    // 原创仓库：有 open_issues 但无 behind
    const issueEids = Object.keys(states).filter(
      (eid) => eid.startsWith(PREFIX) && eid.endsWith(ISSUES_SUFFIX)
    );
    for (const eid of issueEids) {
      const slug = this._slug(eid, ISSUES_SUFFIX);
      if (forkSlugs.has(slug)) continue;
      const state = states[eid];
      const name = this._fullName(eid);
      const pullsState = states[PREFIX + slug + PRS_SUFFIX];
      originals.push({
        entityId: eid,
        name,
        url: "https://github.com/" + name,
        issues: Number(state.state),
        pulls: pullsState ? Number(pullsState.state) : 0,
      });
    }

    forks.sort((a, b) => b.behind - a.behind || a.name.localeCompare(b.name));
    originals.sort((a, b) => a.name.localeCompare(b.name));
    return { forks, originals };
  }

  /* ---------- 交互：单击=详情，长按行=仓库页，长按空白=说明 ---------- */

  _onDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest(".help-overlay")) return; // 弹窗内点击不触发卡片交互
    const row = e.target.closest(".row");
    if (row) {
      // 实体行：单击弹详情，长按弹「打开仓库」确认框
      this._holdEntity = row.dataset.entity;
      this._holdUrl = row.dataset.url;
      this._holdTimer = setTimeout(() => {
        this._holdTimer = null;
        this._confirmUrl = this._holdUrl;
      }, 500);
    } else {
      // 空白处：单击弹说明
      this._onBlank = true;
    }
  }

  _onUp() {
    if (this._holdTimer) {
      clearTimeout(this._holdTimer);
      this._holdTimer = null;
      if (this._holdEntity) {
        this._openMoreInfo(this._holdEntity); // 单击行 → 实体详情
      }
    } else if (this._onBlank) {
      this._help = true; // 单击空白 → 弹说明
    }
    this._holdEntity = null;
    this._holdUrl = null;
    this._onBlank = false;
  }

  _onCancel() {
    if (this._holdTimer) {
      clearTimeout(this._holdTimer);
      this._holdTimer = null;
    }
    this._holdEntity = null;
    this._holdUrl = null;
    this._onBlank = false;
  }

  _openMoreInfo(entityId) {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        bubbles: true,
        composed: true,
        detail: { entityId },
      })
    );
  }

  _openUrl(url) {
    window.open(url, "_blank", "noopener");
  }

  _confirmOpen() {
    if (this._confirmUrl) {
      this._openUrl(this._confirmUrl);
    }
    this._confirmUrl = null;
  }

  /* ---------- 渲染 ---------- */

  /** 正圆 badge：非 0 显示，0 灰色文本。 */
  _badge(value, kind) {
    if (value > 0) {
      return html`<span class="badge ${kind}">${value}</span>`;
    }
    return html`<span class="zero">0</span>`;
  }

  render() {
    const { forks, originals } = this._rows();
    const cfg = this._config;
    const title = cfg.title || cfg.name;
    const icon = cfg.icon;
    return html`
      <ha-card
        @pointerdown=${this._onDown}
        @pointerup=${this._onUp}
        @pointercancel=${this._onCancel}
        @pointerleave=${this._onCancel}
        @contextmenu=${(e) => e.preventDefault()}
      >
        ${title || icon
          ? html`<h1 class="card-header">
              ${icon ? html`<ha-icon icon="${icon}"></ha-icon>` : ""}
              ${title ? html`<span>${title}</span>` : ""}
            </h1>`
          : ""}
        <div class="rows">
          ${forks.length
            ? html`
                <div class="header">
                  <span class="group-title">Fork 仓库</span>
                  <span class="col-label">领先</span>
                  <span class="col-label">落后</span>
                </div>
                ${forks.map(
                  (r) => html`
                    <div class="row" data-entity=${r.entityId} data-url=${r.url}>
                      <span class="name">${r.name}</span>
                      ${this._badge(r.ahead, "ahead")}
                      ${this._badge(r.behind, "behind")}
                    </div>
                  `
                )}
              `
            : ""}
          ${originals.length
            ? html`
                <div class="header">
                  <span class="group-title">原创仓库</span>
                  <span class="col-label">Issues</span>
                  <span class="col-label">PRs</span>
                </div>
                ${originals.map(
                  (r) => html`
                    <div class="row" data-entity=${r.entityId} data-url=${r.url}>
                      <span class="name">${r.name}</span>
                      ${this._badge(r.issues, "issues")}
                      ${this._badge(r.pulls, "pr")}
                    </div>
                  `
                )}
              `
            : ""}
        </div>
        ${this._help ? this._renderHelp() : ""}
        ${this._confirmUrl ? this._renderConfirm() : ""}
      </ha-card>
    `;
  }

  _renderConfirm() {
    return html`
      <div class="help-overlay" @click=${() => (this._confirmUrl = null)}>
        <div class="help-box" @click=${(e) => e.stopPropagation()}>
          <div class="help-title">打开仓库？</div>
          <div class="confirm-url">${this._confirmUrl}</div>
          <div class="confirm-actions">
            <button class="btn-cancel" @click=${() => (this._confirmUrl = null)}>
              取消
            </button>
            <button class="btn-open" @click=${this._confirmOpen}>打开</button>
          </div>
        </div>
      </div>
    `;
  }

  _renderHelp() {
    return html`
      <div class="help-overlay" @click=${() => (this._help = false)}>
        <div class="help-box" @click=${(e) => e.stopPropagation()}>
          <div class="help-title">Fork 同步上游操作说明</div>
          <div class="help-item">
            <div class="help-item-head">
              <span class="dot behind"></span>
              <b>情形一 只落后</b>
            </div>
            <p>
              <code>Sync fork</code> → 点 <code>Update branch</code>。
            </p>
          </div>
          <div class="help-item">
            <div class="help-item-head">
              <span class="dot ahead"></span>
              <b>情形二 只领先</b>
            </div>
            <p>
              无需同步。如需上游采纳，提 PR 给上游即可。
            </p>
          </div>
          <div class="help-item">
            <div class="help-item-head">
              <span class="dot both"></span>
              <b>情形三 既领先又落后</b>
            </div>
            <p>
              上游有新提交，你也有上游没有的提交。同步时要把上游提交合进来，同时保留你的领先提交。
            </p>
            <ul>
              <li><b>网页操作</b>：<code>Sync fork</code> → 点 <code>Update branch</code>。GitHub 会创建 <code>merge commit</code>，既合入上游提交也保留你的领先提交，不会丢提交。冲突按网页提示解决。不要点 <code>Discard commits</code>（会丢弃领先提交）。</li>
              <li><b>命令操作</b>：
                <pre>git remote add upstream 上游URL
git fetch upstream
git merge upstream/main
# 有冲突则解决后：git add . && git commit
git push</pre>
                <code>git merge</code> 会生成 <code>merge commit</code>，保留你的领先提交并合入上游提交；不要用 <code>rebase</code> 或 <code>push --force</code>。
              </li>
            </ul>
          </div>
          <div class="help-item">
            <div class="help-item-head">
              <span class="dot note"></span>
              <b>通用注意</b>
            </div>
            <ul>
              <li>用 <code>merge</code>，不要用 <code>rebase</code> 或 <code>push --force</code></li>
              <li>领先 &gt; 0 时点 <code>Update branch</code> 是安全的，不会丢领先提交</li>
              <li>永远不要点 <code>Discard commits</code>（会丢弃领先提交）</li>
              <li>默认分支不一定是 <code>main</code>，按实际替换</li>
            </ul>
          </div>
          <div class="help-tip">
            单击行 = 实体详情 · 长按行 = 打开仓库页
          </div>
          <button class="help-close" @click=${() => (this._help = false)}>
            知道了
          </button>
        </div>
      </div>
    `;
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }
      .card-header {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .rows {
        padding: 0 16px 16px;
      }
      .header,
      .row {
        display: grid;
        grid-template-columns: 1fr auto auto;
        align-items: center;
        gap: 14px;
      }
      .header {
        margin: 12px 0 4px;
      }
      .group-title {
        font-size: 12px;
        color: var(--secondary-text-color, #9e9e9e);
      }
      .col-label {
        font-size: 12px;
        color: var(--secondary-text-color, #9e9e9e);
        min-width: 24px;
        text-align: center;
      }
      .row {
        padding: 6px 0;
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
      }
      .name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 14px;
      }
      .badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        justify-self: center;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: var(--error-color, #db4437);
        color: #fff;
        font-weight: 600;
        font-size: 12px;
      }
      .badge.ahead {
        background: var(--warning-color, #f4b400);
        color: #1a1a1a;
      }
      .zero {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        justify-self: center;
        width: 24px;
        height: 24px;
        color: var(--secondary-text-color, #9e9e9e);
        font-size: 12px;
      }
      .help-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.55);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }
      .help-box {
        background: var(--card-background-color, #fff);
        border-radius: 16px;
        padding: 22px;
        max-width: 360px;
        width: calc(100% - 40px);
        max-height: 88vh;
        overflow-y: auto;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
      }
      .help-title {
        font-size: 17px;
        font-weight: 600;
        margin-bottom: 16px;
      }
      .help-item {
        margin-bottom: 14px;
      }
      .help-item-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;
      }
      .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        flex: none;
      }
      .dot.behind {
        background: var(--error-color, #db4437);
      }
      .dot.ahead {
        background: var(--warning-color, #f4b400);
      }
      .dot.both {
        background: linear-gradient(
          135deg,
          var(--error-color, #db4437) 50%,
          var(--warning-color, #f4b400) 50%
        );
      }
      .dot.note {
        background: var(--secondary-text-color, #9e9e9e);
      }
      .help-item p {
        margin: 0 0 0 18px;
        font-size: 13px;
        line-height: 1.55;
        color: var(--secondary-text-color, #6c6c6c);
      }
      .help-item ul {
        margin: 4px 0 6px 32px;
        padding: 0;
        font-size: 13px;
        line-height: 1.55;
        color: var(--secondary-text-color, #6c6c6c);
      }
      .help-item li {
        margin: 2px 0;
      }
      .help-item code {
        font-family: var(--code-font-family, "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace);
        font-size: 12px;
        background: var(--secondary-background-color, #f1f3f4);
        padding: 1px 5px;
        border-radius: 4px;
        color: var(--primary-text-color, #212121);
      }
      .help-item pre {
        margin: 6px 0;
        padding: 8px 10px;
        background: var(--secondary-background-color, #f1f3f4);
        border-radius: 8px;
        font-family: var(--code-font-family, "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace);
        font-size: 12px;
        line-height: 1.5;
        color: var(--primary-text-color, #212121);
        white-space: pre;
        overflow-x: auto;
      }
      .help-tip {
        font-size: 12px;
        color: var(--secondary-text-color, #9e9e9e);
        border-top: 1px solid var(--divider-color, #e0e0e0);
        padding-top: 10px;
        margin: 4px 0 14px;
      }
      .help-close {
        display: block;
        margin-left: auto;
        padding: 7px 20px;
        border-radius: 18px;
        border: none;
        background: var(--primary-color, #03a9f4);
        color: #fff;
        font-size: 14px;
        cursor: pointer;
      }
      .confirm-url {
        font-size: 14px;
        word-break: break-all;
        color: var(--secondary-text-color, #6c6c6c);
        margin-bottom: 18px;
      }
      .confirm-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
      }
      .btn-cancel,
      .btn-open {
        padding: 7px 20px;
        border-radius: 18px;
        border: none;
        font-size: 14px;
        cursor: pointer;
      }
      .btn-cancel {
        background: var(--secondary-background-color, #e0e0e0);
        color: var(--primary-text-color, #212121);
      }
      .btn-open {
        background: var(--primary-color, #03a9f4);
        color: #fff;
      }
    `;
  }
}

customElements.define("fork-status-card", ForkStatusCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "fork-status-card",
  name: "Fork Status",
  description:
    "Auto-list fork sync status (ahead/behind) and original repo issues/PR",
});
