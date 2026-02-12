class MapPanel extends HTMLElement {
    protected _shadow: ShadowRoot;

    constructor() {
        super()
        this._shadow = this.attachShadow({ mode: 'open' })
    }

    render() {
        this._shadow.innerHTML = require('../page/index.html');
    }

    set panel(panel: any) {
        console.log('custom panel config', panel.config);
        this.render();
    }

    set hass(hass: any) {
        console.log('entity states', hass.states);
    }
}

customElements.define('map-panel', MapPanel);
