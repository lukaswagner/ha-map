import {
    CameraListenerPass, CameraMatrices, Framebuffer, GL, Program, RenderPass,
} from '@lukaswagner/webgl-toolkit';
import { mat4 } from 'gl-matrix';

const tracked = {
    Target: true,
    Camera: true,
    Data: false,
};

export type GeometryData = {
    pos: Float32Array;
    color: Uint8Array;
};

export class WallPass extends RenderPass<typeof tracked> implements CameraListenerPass {
    protected _target: Framebuffer;
    protected _viewProjection: mat4;
    protected _program: Program;

    protected _geometry: WebGLVertexArrayObject;
    protected _instanceCount: number;
    protected _basePos: WebGLBuffer;
    protected _instancePos: WebGLBuffer;
    protected _instanceColor: WebGLBuffer;
    protected _instancePosData: Float32Array;
    protected _instanceColorData: Uint8Array;

    public constructor(gl: GL, name?: string) {
        super(gl, tracked, name);
    }

    public initialize() {
        this._program = new Program(this._gl, 'wall');
        this._program.vertSrc = require('./shader/wall.vert') as string;
        this._program.fragSrc = require('./shader/wall.frag') as string;
        this._program.compile();

        this._geometry = this._createVAO();

        return true;
    }

    protected _createVAO() {
        const vao = this._gl.createVertexArray();
        this._gl.bindVertexArray(vao);

        this._instanceCount = 0;

        const basePosData = new Float32Array([0, 1, 1, 1, 0, 0, 1, 0]);
        this._basePos = this._gl.createBuffer();
        this._gl.bindBuffer(this._gl.ARRAY_BUFFER, this._basePos);
        this._gl.bufferData(this._gl.ARRAY_BUFFER, basePosData.buffer, this._gl.STATIC_DRAW);

        let pos = this._program.getAttributeLocation('a_basePos');
        this._gl.vertexAttribPointer(pos, 2, this._gl.FLOAT, false, 0, 0);
        this._gl.enableVertexAttribArray(pos);
        this._gl.vertexAttribDivisor(pos, 0);

        this._instancePos = this._gl.createBuffer();
        this._gl.bindBuffer(this._gl.ARRAY_BUFFER, this._instancePos);

        pos = this._program.getAttributeLocation('a_instanceStart');
        this._gl.vertexAttribPointer(pos, 3, this._gl.FLOAT, false, 6*4, 0);
        this._gl.enableVertexAttribArray(pos);
        this._gl.vertexAttribDivisor(pos, 1);

        pos = this._program.getAttributeLocation('a_instanceEnd');
        this._gl.vertexAttribPointer(pos, 3, this._gl.FLOAT, false, 6*4, 3*4);
        this._gl.enableVertexAttribArray(pos);
        this._gl.vertexAttribDivisor(pos, 1);

        this._instanceColor = this._gl.createBuffer();
        this._gl.bindBuffer(this._gl.ARRAY_BUFFER, this._instanceColor);

        pos = this._program.getAttributeLocation('a_instanceColor');
        this._gl.vertexAttribPointer(pos, 3, this._gl.UNSIGNED_BYTE, true, 0, 0);
        this._gl.enableVertexAttribArray(pos);
        this._gl.vertexAttribDivisor(pos, 1);

        this._gl.bindBuffer(this._gl.ARRAY_BUFFER, undefined);
        this._gl.bindVertexArray(undefined);
        return vao;
    }

    protected _upload(buffer: WebGLBuffer, data: ArrayBufferView) {
        this._gl.bindBuffer(this._gl.ARRAY_BUFFER, buffer);
        this._gl.bufferData(this._gl.ARRAY_BUFFER, data.buffer, this._gl.STATIC_DRAW);
        this._gl.bindBuffer(this._gl.ARRAY_BUFFER, undefined);
    }

    protected _setup(): void {
        if (this._dirty.get('Data')) {
            if (this._instancePosData) {
                this._upload(this._instancePos, this._instancePosData);
                this._instanceCount = this._instancePosData.length / 6;
            }
            if (this._instanceColorData)
                this._upload(this._instanceColor, this._instanceColorData);
        }

        this._program.bind();

        if (this._dirty.get('Camera')) {
            this._program.setUniform('u_viewProjection', this._viewProjection);
        }

        this._target.bind();
        this._dirty.reset();
    }

    protected _draw(): void {
        if(this._instanceCount === 0) return;
        this._gl.bindVertexArray(this._geometry);
        this._gl.drawArraysInstanced(this._gl.TRIANGLE_STRIP, 0, 4, this._instanceCount);
        this._gl.bindVertexArray(undefined);
    }

    protected _tearDown(): void {
        this._target.unbind();
        this._program.unbind();
    }

    public set target(v: Framebuffer) {
        this._target = v;
        this._dirty.set('Target');
    }

    public cameraChanged(v: CameraMatrices) {
        this._viewProjection = v.viewProjection;
        this._dirty.set('Camera');
    }

    public set data(data: GeometryData) {
        this._instancePosData = data.pos;
        this._instanceColorData = data.color;
        this._dirty.set('Data');
    }
}
