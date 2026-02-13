import { App } from "./app";
import { Scene } from "./scene";

class MapPanel extends HTMLElement {
    protected _shadow: ShadowRoot;
    protected _app: App;

    public constructor() {
        super()
        this._shadow = this.attachShadow({ mode: 'open' })
    }

    public set panel(panel: any) {
        // console.log('custom panel config', panel.config);
        this.render();

        const canvas = this._shadow.querySelector('#map-panel-canvas');
        this._app = new App(canvas as HTMLCanvasElement);

        this.createScene(panel.config);
    }

    protected render() {
        this._shadow.innerHTML = `
            <style>${require('../page/style.css')}</style>
            ${require('../page/index.html')}
        `;
    }

    protected createScene(config: any) {
        const scene: Scene = {
            rooms: [
                {
                    position: [0, 0, 0],
                    height: 2600,
                    walls: [
                        { angle: 0, length: 5000 },
                        { angle: 90, length: 3000 },
                        { angle: 90, length: 5000 },
                        { angle: 90, length: 3000 },
                    ],
                },
                {
                    position: [0, 3200, 0],
                    height: 2600,
                    walls: [
                        { angle: 0, length: 5000 },
                        { angle: 90, length: 3000 },
                        { angle: 90, length: 5000 },
                        { angle: 90, length: 3000 },
                    ],
                },
                {
                    position: [-200, 0, 0],
                    height: 2600,
                    walls: [
                        { angle: 90, length: 6200 },
                        { angle: 90, length: 3000 },
                        { angle: 90, length: 6200 },
                        { angle: 90, length: 3000 },
                    ],
                }
            ]
        }
        this._app.createScene(scene);
    }

    public set hass(hass: any) {
        // console.log('entity states', hass.states);
    }
}

customElements.define('map-panel', MapPanel);
