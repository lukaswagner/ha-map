import { Camera, Turntable } from "@lukaswagner/webgl-toolkit";
import { Renderer } from "./renderer";
import { Room, Scene, Wall } from './scene';
import { vec3 } from "gl-matrix";

export class App {
    protected _canvas: HTMLCanvasElement;
    protected _renderer: Renderer;
    protected _camera: Camera;

    public constructor(canvas: HTMLCanvasElement) {
        this._canvas = canvas;

        const contextAttributes: WebGLContextAttributes = { antialias: false, alpha: false };
        const gl = this._canvas.getContext('webgl2', contextAttributes);
        if (!gl) throw new Error('Could not acquire WebGL context');

        this._camera = new Camera();
        this._camera.eye = [0, 0.1, 5];
        this._camera.near = 0.1;
        this._camera.far = 10000;
        this._camera.fovY = 80;

        this._renderer = new Renderer(gl);
        this._renderer.camera = this._camera;
        this._renderer.initialize();

        requestAnimationFrame((t) => this._draw(t));
    }

    protected _draw(time: number) {
        const shouldDraw = this._renderer.prepare(time);
        if (shouldDraw) this._renderer.draw(time);
        requestAnimationFrame((t) => this._draw(t));
    }

    public createScene(scene: Scene) {
        const { minPos, maxPos } = this.createWallGeometry(scene.rooms);

        const x = (minPos[0] + maxPos[0]) / 2;
        const y = (minPos[1] + maxPos[1]) / 2;
        this._camera.eye = [x, y, maxPos[2] * 4];
        this._camera.center = [x, y, minPos[2]];
    }

    protected createWallGeometry(rooms: Room[]) {
        const wallCount = rooms.reduce((p, c) => p + c.walls.length, 0);
        const minPos = vec3.fromValues(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY);
        const maxPos = vec3.fromValues(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY);

        const positions = new Float32Array(wallCount * 6);
        const colors = new Uint8Array(wallCount * 3);
        let index = 0;

        function writeWall(startFloor: vec3, endCeiling: vec3, color: vec3) {
            positions[index*6+0] = startFloor[0];
            positions[index*6+1] = startFloor[1];
            positions[index*6+2] = startFloor[2];
            positions[index*6+3] = endCeiling[0];
            positions[index*6+4] = endCeiling[1];
            positions[index*6+5] = endCeiling[2];
            colors[index*3+0] = color[0];
            colors[index*3+1] = color[1];
            colors[index*3+2] = color[2];
            index++;
        }

        for(const room of rooms) {
            const pos = vec3.fromValues(...room.position);
            const dir = vec3.fromValues(1, 0, 0);
            for(const wall of room.walls) {
                const color = wall.color ?? room.color ?? [0xff, 0xff, 0xff];
                vec3.rotateZ(dir, dir, [0, 0, 0], wall.angle / 180 * Math.PI);

                const endFloor = vec3.scaleAndAdd(vec3.create(), pos, dir, wall.length);
                const endCeiling = vec3.clone(endFloor);
                endCeiling[2] =+ room.height;

                writeWall(pos, endCeiling, color);

                vec3.min(minPos, minPos, pos);
                vec3.min(minPos, minPos, endCeiling);
                vec3.max(maxPos, maxPos, pos);
                vec3.max(maxPos, maxPos, endCeiling);

                vec3.copy(pos, endFloor);
            }
        }

        this._renderer.walls = { pos: positions, color: colors };

        return { minPos, maxPos };
    }
}
