var M=globalThis,O=M.ShadowRoot&&(M.ShadyCSS===void 0||M.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,I=Symbol(),Y=new WeakMap,w=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==I)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(O&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=Y.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&Y.set(e,t))}return t}toString(){return this.cssText}},tt=o=>new w(typeof o=="string"?o:o+"",void 0,I),D=(o,...t)=>{let e=o.length===1?o[0]:t.reduce((s,i,n)=>s+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+o[n+1],o[0]);return new w(e,o,I)},et=(o,t)=>{if(O)o.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let s=document.createElement("style"),i=M.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=e.cssText,o.appendChild(s)}},L=O?o=>o:o=>o instanceof CSSStyleSheet?(t=>{let e="";for(let s of t.cssRules)e+=s.cssText;return tt(e)})(o):o;var{is:bt,defineProperty:vt,getOwnPropertyDescriptor:yt,getOwnPropertyNames:xt,getOwnPropertySymbols:At,getPrototypeOf:St}=Object,R=globalThis,st=R.trustedTypes,wt=st?st.emptyScript:"",Et=R.reactiveElementPolyfillSupport,E=(o,t)=>o,j={toAttribute(o,t){switch(t){case Boolean:o=o?wt:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,t){let e=o;switch(t){case Boolean:e=o!==null;break;case Number:e=o===null?null:Number(o);break;case Object:case Array:try{e=JSON.parse(o)}catch{e=null}}return e}},ot=(o,t)=>!bt(o,t),it={attribute:!0,type:String,converter:j,reflect:!1,useDefault:!1,hasChanged:ot};Symbol.metadata??=Symbol("metadata"),R.litPropertyMetadata??=new WeakMap;var m=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=it){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,e);i!==void 0&&vt(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){let{get:i,set:n}=yt(this.prototype,t)??{get(){return this[e]},set(r){this[e]=r}};return{get:i,set(r){let l=i?.call(this);n?.call(this,r),this.requestUpdate(t,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??it}static _$Ei(){if(this.hasOwnProperty(E("elementProperties")))return;let t=St(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(E("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(E("properties"))){let e=this.properties,s=[...xt(e),...At(e)];for(let i of s)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[s,i]of e)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[e,s]of this.elementProperties){let i=this._$Eu(e,s);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)e.unshift(L(i))}else t!==void 0&&e.push(L(t));return e}static _$Eu(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return et(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let n=(s.converter?.toAttribute!==void 0?s.converter:j).toAttribute(e,s.type);this._$Em=t,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(t,e){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let n=s.getPropertyOptions(i),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:j;this._$Em=i;let l=r.fromAttribute(e,n.type);this[i]=l??this._$Ej?.get(i)??l,this._$Em=null}}requestUpdate(t,e,s,i=!1,n){if(t!==void 0){let r=this.constructor;if(i===!1&&(n=this[t]),s??=r.getPropertyOptions(t),!((s.hasChanged??ot)(n,e)||s.useDefault&&s.reflect&&n===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:n},r){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),n!==!0||r!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,n]of this._$Ep)this[i]=n;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,n]of s){let{wrapped:r}=n,l=this[i];r!==!0||this._$AL.has(i)||l===void 0||this.C(i,void 0,n,l)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(e)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};m.elementStyles=[],m.shadowRootOptions={mode:"open"},m[E("elementProperties")]=new Map,m[E("finalized")]=new Map,Et?.({ReactiveElement:m}),(R.reactiveElementVersions??=[]).push("2.1.2");var X=globalThis,rt=o=>o,H=X.trustedTypes,nt=H?H.createPolicy("lit-html",{createHTML:o=>o}):void 0,pt="$lit$",g=`lit$${Math.random().toFixed(9).slice(2)}$`,ut="?"+g,Ct=`<${ut}>`,y=document,k=()=>y.createComment(""),U=o=>o===null||typeof o!="object"&&typeof o!="function",J=Array.isArray,kt=o=>J(o)||typeof o?.[Symbol.iterator]=="function",B=`[ 	
\f\r]`,C=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,at=/-->/g,lt=/>/g,b=RegExp(`>|${B}(?:([^\\s"'>=/]+)(${B}*=${B}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ht=/'/g,ct=/"/g,ft=/^(?:script|style|textarea|title)$/i,G=o=>(t,...e)=>({_$litType$:o,strings:t,values:e}),u=G(1),zt=G(2),It=G(3),x=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),dt=new WeakMap,v=y.createTreeWalker(y,129);function mt(o,t){if(!J(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return nt!==void 0?nt.createHTML(t):t}var Ut=(o,t)=>{let e=o.length-1,s=[],i,n=t===2?"<svg>":t===3?"<math>":"",r=C;for(let l=0;l<e;l++){let a=o[l],c,d,h=-1,f=0;for(;f<a.length&&(r.lastIndex=f,d=r.exec(a),d!==null);)f=r.lastIndex,r===C?d[1]==="!--"?r=at:d[1]!==void 0?r=lt:d[2]!==void 0?(ft.test(d[2])&&(i=RegExp("</"+d[2],"g")),r=b):d[3]!==void 0&&(r=b):r===b?d[0]===">"?(r=i??C,h=-1):d[1]===void 0?h=-2:(h=r.lastIndex-d[2].length,c=d[1],r=d[3]===void 0?b:d[3]==='"'?ct:ht):r===ct||r===ht?r=b:r===at||r===lt?r=C:(r=b,i=void 0);let _=r===b&&o[l+1].startsWith("/>")?" ":"";n+=r===C?a+Ct:h>=0?(s.push(c),a.slice(0,h)+pt+a.slice(h)+g+_):a+g+(h===-2?l:_)}return[mt(o,n+(o[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},P=class o{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let n=0,r=0,l=t.length-1,a=this.parts,[c,d]=Ut(t,e);if(this.el=o.createElement(c,s),v.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(i=v.nextNode())!==null&&a.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(let h of i.getAttributeNames())if(h.endsWith(pt)){let f=d[r++],_=i.getAttribute(h).split(g),N=/([.?@])?(.*)/.exec(f);a.push({type:1,index:n,name:N[2],strings:_,ctor:N[1]==="."?W:N[1]==="?"?V:N[1]==="@"?q:S}),i.removeAttribute(h)}else h.startsWith(g)&&(a.push({type:6,index:n}),i.removeAttribute(h));if(ft.test(i.tagName)){let h=i.textContent.split(g),f=h.length-1;if(f>0){i.textContent=H?H.emptyScript:"";for(let _=0;_<f;_++)i.append(h[_],k()),v.nextNode(),a.push({type:2,index:++n});i.append(h[f],k())}}}else if(i.nodeType===8)if(i.data===ut)a.push({type:2,index:n});else{let h=-1;for(;(h=i.data.indexOf(g,h+1))!==-1;)a.push({type:7,index:n}),h+=g.length-1}n++}}static createElement(t,e){let s=y.createElement("template");return s.innerHTML=t,s}};function A(o,t,e=o,s){if(t===x)return t;let i=s!==void 0?e._$Co?.[s]:e._$Cl,n=U(t)?void 0:t._$litDirective$;return i?.constructor!==n&&(i?._$AO?.(!1),n===void 0?i=void 0:(i=new n(o),i._$AT(o,e,s)),s!==void 0?(e._$Co??=[])[s]=i:e._$Cl=i),i!==void 0&&(t=A(o,i._$AS(o,t.values),i,s)),t}var F=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??y).importNode(e,!0);v.currentNode=i;let n=v.nextNode(),r=0,l=0,a=s[0];for(;a!==void 0;){if(r===a.index){let c;a.type===2?c=new T(n,n.nextSibling,this,t):a.type===1?c=new a.ctor(n,a.name,a.strings,this,t):a.type===6&&(c=new K(n,this,t)),this._$AV.push(c),a=s[++l]}r!==a?.index&&(n=v.nextNode(),r++)}return v.currentNode=y,i}p(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}},T=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=A(this,t,e),U(t)?t===p||t==null||t===""?(this._$AH!==p&&this._$AR(),this._$AH=p):t!==this._$AH&&t!==x&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):kt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==p&&U(this._$AH)?this._$AA.nextSibling.data=t:this.T(y.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=P.createElement(mt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{let n=new F(i,this),r=n.u(this.options);n.p(e),this.T(r),this._$AH=n}}_$AC(t){let e=dt.get(t.strings);return e===void 0&&dt.set(t.strings,e=new P(t)),e}k(t){J(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,i=0;for(let n of t)i===e.length?e.push(s=new o(this.O(k()),this.O(k()),this,this.options)):s=e[i],s._$AI(n),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let s=rt(t).nextSibling;rt(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},S=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,n){this.type=1,this._$AH=p,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=n,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=p}_$AI(t,e=this,s,i){let n=this.strings,r=!1;if(n===void 0)t=A(this,t,e,0),r=!U(t)||t!==this._$AH&&t!==x,r&&(this._$AH=t);else{let l=t,a,c;for(t=n[0],a=0;a<n.length-1;a++)c=A(this,l[s+a],e,a),c===x&&(c=this._$AH[a]),r||=!U(c)||c!==this._$AH[a],c===p?t=p:t!==p&&(t+=(c??"")+n[a+1]),this._$AH[a]=c}r&&!i&&this.j(t)}j(t){t===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},W=class extends S{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===p?void 0:t}},V=class extends S{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==p)}},q=class extends S{constructor(t,e,s,i,n){super(t,e,s,i,n),this.type=5}_$AI(t,e=this){if((t=A(this,t,e,0)??p)===x)return;let s=this._$AH,i=t===p&&s!==p||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,n=t!==p&&(s===p||i);i&&this.element.removeEventListener(this.name,this,s),n&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},K=class{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){A(this,t)}};var Pt=X.litHtmlPolyfillSupport;Pt?.(P,T),(X.litHtmlVersions??=[]).push("3.3.3");var _t=(o,t,e)=>{let s=e?.renderBefore??t,i=s._$litPart$;if(i===void 0){let n=e?.renderBefore??null;s._$litPart$=i=new T(t.insertBefore(k(),n),n,void 0,e??{})}return i._$AI(o),i};var Z=globalThis,$=class extends m{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=_t(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return x}};$._$litElement$=!0,$.finalized=!0,Z.litElementHydrateSupport?.({LitElement:$});var Tt=Z.litElementPolyfillSupport;Tt?.({LitElement:$});(Z.litElementVersions??=[]).push("4.2.2");var z="sensor.",gt="_fork_status",$t="_fork_status_open_issues",Nt="_fork_status_pull_requests",Q=class extends ${static get properties(){return{hass:{},_config:{},_help:{state:!0},_confirmUrl:{state:!0}}}setConfig(t){this._config=t||{}}getCardSize(){let{forks:t,originals:e}=this._rows();return(t.length?t.length+1:0)+(e.length?e.length+1:0)}_slug(t,e){return t.slice(z.length,-e.length)}_fullName(t){let s=(this.hass&&this.hass.entities||{})[t]||{};return(s.original_name||s.name||"").replace(/ fork status.*$/,"")}_rows(){let t=this.hass&&this.hass.states||{},e=[],s=[],i=Object.keys(t).filter(l=>l.startsWith(z)&&l.endsWith(gt)),n=new Set(i.map(l=>this._slug(l,gt)));for(let l of i){let a=t[l],c=this._fullName(l);e.push({entityId:l,name:c,url:"https://github.com/"+c,ahead:a.attributes&&a.attributes.ahead!=null?Number(a.attributes.ahead):0,behind:Number(a.state)})}let r=Object.keys(t).filter(l=>l.startsWith(z)&&l.endsWith($t));for(let l of r){let a=this._slug(l,$t);if(n.has(a))continue;let c=t[l],d=this._fullName(l),h=t[z+a+Nt];s.push({entityId:l,name:d,url:"https://github.com/"+d,issues:Number(c.state),pulls:h?Number(h.state):0})}return e.sort((l,a)=>a.behind-l.behind||l.name.localeCompare(a.name)),s.sort((l,a)=>l.name.localeCompare(a.name)),{forks:e,originals:s}}_onDown(t){if(t.pointerType==="mouse"&&t.button!==0||t.target.closest(".help-overlay"))return;let e=t.target.closest(".row");e?(this._holdEntity=e.dataset.entity,this._holdUrl=e.dataset.url,this._holdTimer=setTimeout(()=>{this._holdTimer=null,this._confirmUrl=this._holdUrl},500)):this._onBlank=!0}_onUp(){this._holdTimer?(clearTimeout(this._holdTimer),this._holdTimer=null,this._holdEntity&&this._openMoreInfo(this._holdEntity)):this._onBlank&&(this._help=!0),this._holdEntity=null,this._holdUrl=null,this._onBlank=!1}_onCancel(){this._holdTimer&&(clearTimeout(this._holdTimer),this._holdTimer=null),this._holdEntity=null,this._holdUrl=null,this._onBlank=!1}_openMoreInfo(t){this.dispatchEvent(new CustomEvent("hass-more-info",{bubbles:!0,composed:!0,detail:{entityId:t}}))}_openUrl(t){window.open(t,"_blank","noopener")}_confirmOpen(){this._confirmUrl&&this._openUrl(this._confirmUrl),this._confirmUrl=null}_badge(t,e){return t>0?u`<span class="badge ${e}">${t}</span>`:u`<span class="zero">0</span>`}render(){let{forks:t,originals:e}=this._rows(),s=this._config,i=s.title||s.name,n=s.icon;return u`
      <ha-card
        @pointerdown=${this._onDown}
        @pointerup=${this._onUp}
        @pointercancel=${this._onCancel}
        @pointerleave=${this._onCancel}
        @contextmenu=${r=>r.preventDefault()}
      >
        ${i||n?u`<h1 class="card-header">
              ${n?u`<ha-icon icon="${n}"></ha-icon>`:""}
              ${i?u`<span>${i}</span>`:""}
            </h1>`:""}
        <div class="rows">
          ${t.length?u`
                <div class="header">
                  <span class="group-title">Fork 仓库</span>
                  <span class="col-label">领先</span>
                  <span class="col-label">落后</span>
                </div>
                ${t.map(r=>u`
                    <div class="row" data-entity=${r.entityId} data-url=${r.url}>
                      <span class="name">${r.name}</span>
                      ${this._badge(r.ahead,"ahead")}
                      ${this._badge(r.behind,"behind")}
                    </div>
                  `)}
              `:""}
          ${e.length?u`
                <div class="header">
                  <span class="group-title">原创仓库</span>
                  <span class="col-label">Issues</span>
                  <span class="col-label">PRs</span>
                </div>
                ${e.map(r=>u`
                    <div class="row" data-entity=${r.entityId} data-url=${r.url}>
                      <span class="name">${r.name}</span>
                      ${this._badge(r.issues,"issues")}
                      ${this._badge(r.pulls,"pr")}
                    </div>
                  `)}
              `:""}
        </div>
        ${this._help?this._renderHelp():""}
        ${this._confirmUrl?this._renderConfirm():""}
      </ha-card>
    `}_renderConfirm(){return u`
      <div class="help-overlay" @click=${()=>this._confirmUrl=null}>
        <div class="help-box" @click=${t=>t.stopPropagation()}>
          <div class="help-title">打开仓库？</div>
          <div class="confirm-url">${this._confirmUrl}</div>
          <div class="confirm-actions">
            <button class="btn-cancel" @click=${()=>this._confirmUrl=null}>
              取消
            </button>
            <button class="btn-open" @click=${this._confirmOpen}>打开</button>
          </div>
        </div>
      </div>
    `}_renderHelp(){return u`
      <div class="help-overlay" @click=${()=>this._help=!1}>
        <div class="help-box" @click=${t=>t.stopPropagation()}>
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
          <button class="help-close" @click=${()=>this._help=!1}>
            知道了
          </button>
        </div>
      </div>
    `}static get styles(){return D`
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
    `}};customElements.define("fork-status-card",Q);window.customCards=window.customCards||[];window.customCards.push({type:"fork-status-card",name:"Fork Status",description:"Auto-list fork sync status (ahead/behind) and original repo issues/PR"});
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
