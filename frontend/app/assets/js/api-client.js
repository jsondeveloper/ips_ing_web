(() => {
    const apiRoot = new URL('../../../../api/', document.currentScript.src);
    const loadingOverlayId = 'ipsLoadingOverlay';
    const requestDelay = 100;
    const minimumVisibleTime = 180;
    let activeRequests = 0;
    let navigationPending = false;
    let visibleAt = 0;
    let showTimer = null;
    let hideTimer = null;

    function getLoadingOverlay() {
        let overlay = document.getElementById(loadingOverlayId);
        if (overlay || !document.body) return overlay;

        overlay = document.createElement('div');
        overlay.id = loadingOverlayId;
        overlay.className = 'ips-loading-overlay';
        overlay.setAttribute('aria-hidden', 'true');
        overlay.innerHTML = `
            <div class="ips-loading-card" role="status" aria-live="polite">
                <span class="ips-loading-spinner" aria-hidden="true"></span>
                <span>Cargando...</span>
            </div>`;
        document.body.appendChild(overlay);

        return overlay;
    }

    function revealLoadingOverlay() {
        const overlay = getLoadingOverlay();
        if (!overlay) return;

        if (!overlay.classList.contains('is-visible')) visibleAt = Date.now();
        overlay.classList.add('is-visible');
        overlay.setAttribute('aria-hidden', 'false');
    }

    function concealLoadingOverlay() {
        const overlay = getLoadingOverlay();
        if (!overlay) return;

        overlay.classList.remove('is-visible');
        overlay.setAttribute('aria-hidden', 'true');
    }

    function updateLoadingOverlay() {
        const overlay = getLoadingOverlay();
        if (!overlay) return;

        window.clearTimeout(showTimer);
        window.clearTimeout(hideTimer);

        if (navigationPending) {
            revealLoadingOverlay();
            return;
        }

        if (activeRequests > 0) {
            if (!overlay.classList.contains('is-visible')) {
                showTimer = window.setTimeout(() => {
                    if (activeRequests > 0 && !navigationPending) revealLoadingOverlay();
                }, requestDelay);
            }
            return;
        }

        if (overlay.classList.contains('is-visible')) {
            const remaining = Math.max(0, minimumVisibleTime - (Date.now() - visibleAt));
            hideTimer = window.setTimeout(() => {
                if (activeRequests === 0 && !navigationPending) concealLoadingOverlay();
            }, remaining);
        }
    }

    window.ipsLoading = {
        beginRequest() {
            activeRequests += 1;
            updateLoadingOverlay();
            let finished = false;

            return () => {
                if (finished) return;
                finished = true;
                activeRequests = Math.max(0, activeRequests - 1);
                updateLoadingOverlay();
            };
        },
        showNavigation() {
            navigationPending = true;
            updateLoadingOverlay();
        },
        hideNavigation() {
            navigationPending = false;
            updateLoadingOverlay();
        }
    };

    const nativeFetch = window.fetch.bind(window);
    window.fetch = (...args) => {
        const finishLoading = window.ipsLoading.beginRequest();
        let request;

        try {
            request = nativeFetch(...args);
        } catch (error) {
            finishLoading();
            throw error;
        }

        return request.finally(finishLoading);
    };

    document.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }

        const element = event.target instanceof Element ? event.target : event.target.parentElement;
        const link = element?.closest('a[href]');
        if (!link || link.hasAttribute('download') || (link.target && !['_self', 'contenido'].includes(link.target))) {
            return;
        }

        const destination = new URL(link.href, window.location.href);
        if (destination.origin !== window.location.origin) return;
        if (
            destination.pathname === window.location.pathname
            && destination.search === window.location.search
            && destination.hash
        ) {
            return;
        }

        window.setTimeout(() => {
            if (!event.defaultPrevented) window.ipsLoading.showNavigation();
        }, 0);
    });

    document.addEventListener('submit', event => {
        const form = event.target;
        if (event.defaultPrevented || !(form instanceof HTMLFormElement) || !form.checkValidity()) return;

        window.ipsLoading.showNavigation();
    });

    window.addEventListener('beforeunload', () => {
        if (window.parent !== window) {
            window.parent.postMessage({ type: 'ips-loading:navigate' }, window.location.origin);
        }
    });

    window.ipsApi = {
        async request(resource, options = {}) {
            const finishLoading = window.ipsLoading.beginRequest();

            try {
                const response = await fetch(new URL(resource, apiRoot), {
                    credentials: 'same-origin',
                    ...options,
                    headers: {
                        Accept: 'application/json',
                        ...(sessionStorage.getItem('apiToken')
                            ? { Authorization: `Bearer ${sessionStorage.getItem('apiToken')}` }
                            : {}),
                        ...(options.headers || {}),
                        ...(options.body ? { 'Content-Type': 'application/json' } : {})
                    }
                });
                const payload = response.status === 204 ? null : await response.json().catch(() => null);

                if (!response.ok) {
                    if (response.status === 401) sessionStorage.removeItem('apiToken');
                    throw new Error(payload?.error?.message || `Error HTTP ${response.status}`);
                }

                return payload?.data;
            } finally {
                finishLoading();
            }
        },

        escape(value) {
            const element = document.createElement('span');
            element.textContent = value == null ? '' : String(value);
            return element.innerHTML;
        }
    };
})();
