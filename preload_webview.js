const { contextBridge, ipcRenderer, webFrame } = require('electron');
contextBridge.exposeInMainWorld("opd_system", {
    async get_column_posts_settings(column_type) {
        const result = await ipcRenderer.invoke('get_column_posts_settings', { type: column_type });
        return result;
    },
    async get_public_opd_settings() {
        const result = await ipcRenderer.invoke('get_public_opd_settings');
        return result;
    },
    open_default_browser(url) {
        ipcRenderer.send('open_default_browser', url);
        return true;
    },
    text_review(str) {
        const result = ipcRenderer.invoke('start_text_review', { text: str });
        return result;
    },
    open_media_viewer(media_info, selected_index) {
        ipcRenderer.send('open_media_viewer', media_info, selected_index);
        return true;
    },
});
//ユーティリティ関連
(async () => {
    const settings = await ipcRenderer.invoke('get_public_opd_settings');

    async function removeShareTracker() {
        if (!['x.com', 'twitter.com'].includes(location.hostname)) return;

        //URLから除去対象のパラメータを取り除く
        const TARGET_PARAMS = "s|a";
        const PARAM_PATTERN = new RegExp(`[?&](?:${TARGET_PARAMS})=[^&#]*`, "g");
        const cleanText = (text) =>
            text.replace(
                /https?:\/\/(?:[\w-]+\.)*(?:x|twitter)\.com(?![\w-]|\.[\w-])\S*/gi,
                (url) => url.replace(PARAM_PATTERN, "").replace(/^([^?#]*)&/, "$1?"),
            );

        /* navigator.clipboard.writeText()のパターン(新クライアントで使われる) */
        const originalWriteText = Clipboard.prototype.writeText;
        Clipboard.prototype.writeText = function (text) {
            return originalWriteText.call(this, cleanText(String(text)));
        };

        /* document.execCommand()のパターン(新クライアントで使われる) */
        const originalExecCommand = Document.prototype.execCommand;
        Document.prototype.execCommand = function (...commandArguments) {
            const isCopyCommand = String(commandArguments[0]).toLowerCase() === "copy";
            const selectedText = isCopyCommand ? getSelection().toString() : "";
            const cleanedText = cleanText(selectedText);

            //copy以外や書き換えが不要な場合は元のexecCommandに任せる
            if (cleanedText === selectedText) {
                return originalExecCommand.apply(this, commandArguments);
            }

            //Clipboard APIにアップグレードしてコピーする
            originalWriteText
                .call(navigator.clipboard, cleanedText)
                .catch((error) => console.warn("writeText failed:", error));

            return true;
        };
    };

    //戻る・進むなどのUIを追加する
    function appendNavigationUi() {
        //新クライアントのハイドレーションなどで判定領域が消された場合に付け直す
        customElements.define('opd-nav-edge', class extends HTMLElement {
            disconnectedCallback() {
                setTimeout(() => document.body.append(this), 0);
            }
        });
        //ボタンに使用するCSSを追加
        document.querySelector("head").insertAdjacentHTML("afterbegin", `
            <style>
                opd-nav-edge { position: fixed; top: 0; bottom: 0; width: 14px; z-index: 40; }
                opd-nav-edge > button { position: absolute; display: flex; align-items: center; justify-content: center; width: 32px; height: 48px; padding: 0; border: 0; border-radius: 0 12px 12px 0; background: var(--tab-color); color: var(--tab-text); cursor: pointer; filter: drop-shadow(0 0 2px #0005); visibility: hidden; opacity: 0; transition: opacity .15s .3s, visibility .15s .3s; }
                opd-nav-edge > button::before, opd-nav-edge > button::after { content: ''; position: absolute; left: 0; width: 12px; height: 12px; }
                opd-nav-edge > button::before { top: -12px; background: radial-gradient(circle at 100% 0, transparent 12px, var(--tab-color) 12.5px); }
                opd-nav-edge > button::after { bottom: -12px; background: radial-gradient(circle at 100% 100%, transparent 12px, var(--tab-color) 12.5px); }
                opd-nav-edge > button:hover { filter: drop-shadow(0 0 2px #0005) brightness(1.2); }
                opd-nav-edge:hover > button { visibility: visible; opacity: 1; transition: opacity .08s; }
                opd-nav-edge > button > span { width: 9px; height: 9px; border: solid currentColor; border-width: 0 0 2px 2px; border-radius: 1px; transform: translateX(2px) rotate(45deg); }
            </style>
        `);
        //ボタンを追加
        document.body.insertAdjacentHTML('beforeend', `
            <opd-nav-edge style="left: 0"><button aria-label="戻る" data-method="back" style="left: 0"><span></span></button></opd-nav-edge>
            <opd-nav-edge style="right: 0"><button aria-label="進む" data-method="forward" style="right: 0; transform: scaleX(-1)"><span></span></button></opd-nav-edge>
        `);

        //ボタンの動作を追加
        const [back_edge, forward_edge] = document.querySelectorAll('opd-nav-edge');
        [back_edge, forward_edge].forEach((edge) => {
            const button = edge.firstChild;
            button.addEventListener('click', () => history[button.dataset.method]());

            //表示判定用の領域に入った際に表示カラーとボタンを置く高さを決める
            edge.addEventListener('pointerenter', (event) => {
                const text = getComputedStyle(document.body).color;
                const background = [document.body, document.documentElement].map((element) => getComputedStyle(element).backgroundColor).find((color) => color !== 'rgba(0, 0, 0, 0)');
                edge.style.setProperty('--tab-text', text);
                edge.style.setProperty('--tab-color', `color-mix(in srgb, ${text} 12%, ${background})`);
                button.style.top = `${Math.min(Math.max(event.clientY - 24, 20), innerHeight - 68)}px`;
            });
        });

        //履歴変更が発生した際に行けない方向の領域を消す
        const update = () => {
            const isolated = history.isolated;
            if (isolated) {
                back_edge.hidden = isolated.backHistory.length === 0;
                forward_edge.hidden = isolated.forwardHistory.length === 0;
            } else {
                back_edge.hidden = !navigation.canGoBack;
                forward_edge.hidden = !navigation.canGoForward;
            }
        };
        navigation.addEventListener('currententrychange', update);
        update();
    }

    function repairNewClientUi() {
        const isNewClient = Object?.keys(document.querySelector('html')?.dataset).some(key=>['appEnv', 'appVersion'].includes(key));
        if(!isNewClient) return;

        //内部で表示をデスクトップサイズにして、ナビゲーションバーやタイムラインの投稿欄を復活させる
        const query = '(width >= 512px)';
        const normalize = (text) => text.replace(/\s+/g, '');
        const descriptor = Object.getOwnPropertyDescriptor(MediaQueryList.prototype, 'matches');
        Object.defineProperty(MediaQueryList.prototype, 'matches', {
            configurable: true,
            get() {
                return normalize(this.media) === normalize(query) ? true : descriptor.get.call(this);
            },
        });

        //ナビゲーションバーなどのサイズ調整をする
        document.head.insertAdjacentHTML('beforeend', `
            <style>
                @media (max-width: 511.98px) {
                    :root { --opd-sidebar-zoom: 0.90; --opd-sidebar-width: calc(72px * var(--opd-sidebar-zoom) + 1px); --opd-sidebar-on: 1; }
                    :where(div.hidden:has(nav a[href="/i/history"])) { display: block !important; position: fixed; inset: 0 auto 0 0; z-index: 39; overflow-y: auto; background: var(--x-bg-primary, Canvas); border-inline-end: 1px solid rgba(127, 127, 127, .3); zoom: var(--opd-sidebar-zoom); --x-page-height: calc(100dvh / var(--opd-sidebar-zoom)); }
                    div:has(> [data-bottom-bar]) { display: none !important; }
                    body { padding-inline-start: calc((var(--opd-sidebar-width) + 8px) * var(--opd-sidebar-on)); }
                    div:has(> [data-slot="xds-combobox-list"]) { left: calc(var(--opd-sidebar-width) * var(--opd-sidebar-on)); }
                }
            </style>
        `);
    };
    
    function visibleNewClientTlPostPanel() {
        //タイムラインで投稿欄を表示させる
        document.head.insertAdjacentHTML('beforeend', `
            <style>
                @media (max-width: 511.98px) {
                    div.hidden:has(> form) { display: block !important; }
                }
            </style>
        `);
    };
    function oldTlVisiblePostPanel() {
        const isNewClient = Object?.keys(document.querySelector('html')?.dataset).some(key => ['appEnv', 'appVersion'].includes(key));
        if (isNewClient) return;

        document.head.insertAdjacentHTML('beforeend', `
            <style>
                [role="progressbar"] + div:has([data-testid="tweetButtonInline"]):not([data-testid^="inline_reply"] *){display: block !important;visibility: visible!important;height: unset!important;padding: unset!important;}
            </style>
        `);
    }

    //リンクコピー時にトラッキングパラメータを削除する
    if (settings.is_remove_share_tracker) webFrame.executeJavaScript(`(${removeShareTracker.toString()})()`);

    //ナビゲーションボタンを追加する
    webFrame.executeJavaScript(`(${appendNavigationUi.toString()})()`);

    //新クライアントのモバイル表示で失われた機能を戻す
    if (settings.new_client_disable_mobile_ui) webFrame.executeJavaScript(`(${repairNewClientUi.toString()})()`);
    //新クライアントのTLで投稿パネルを表示させる
    if (settings.new_client_visible_tl_post_panel && settings.new_client_disable_mobile_ui) webFrame.executeJavaScript(`(${visibleNewClientTlPostPanel.toString()})()`);

    //旧クライアントでタイムラインカラムのトップ非表示時にツイートフォームを表示する
    if(settings.old_client_tl_visible_post_panel) webFrame.executeJavaScript(`(${oldTlVisiblePostPanel.toString()})()`);
})();

//マウスのサイドボタン(戻る/進む)の動作を追加する
const isSide = (e) => e.button === 3 || e.button === 4;

function onSideButton(e) {
    if (!isSide(e)) return;
    e.stopImmediatePropagation();
    if (e.type.startsWith('pointer')) return; // preventDefault すると mouseup が発生しなくなる
    e.preventDefault();
    if (e.type === 'mouseup') e.button === 3 ? history.back() : history.forward();
}

addEventListener('pointerdown', onSideButton, true);
addEventListener('pointerup', onSideButton, true);
addEventListener('mousedown', onSideButton, true);
addEventListener('mouseup', onSideButton, true);
addEventListener('auxclick', onSideButton, true);