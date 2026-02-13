import {
    Renderer as BaseRenderer, CanvasFramebuffer, Framebuffer, FullscreenPass, TextureFormats,
} from '@lukaswagner/webgl-toolkit';
import { WallPass, GeometryData as WallGeometry } from './wallPass';

export class Renderer extends BaseRenderer {
    protected _wallPass: WallPass;

    public initialize(): void {
        const canvasFbo = new CanvasFramebuffer(this._gl);
        this._framebuffers.push(canvasFbo);

        this._wallPass = new WallPass(this._gl);
        this._wallPass.initialize();
        this._wallPass.target = canvasFbo;
        this._wallPass.preDraw = () => canvasFbo.clear();
        this._passes.push(this._wallPass);

        this._gl.enable(this._gl.DEPTH_TEST);
        this._gl.enable(this._gl.CULL_FACE);

        super.initialize();
    }

    public set walls(data: WallGeometry) {
        this._wallPass.data = data;
    }
}
