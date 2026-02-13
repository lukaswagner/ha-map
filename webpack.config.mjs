import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * @returns {import("webpack").Configuration}
 */
export default function () {
    const baseDir = dirname(fileURLToPath(import.meta.url));
    const buildDir = resolve(baseDir, 'build');

    return {
        entry: {
            index: './src/index.ts',
        },
        output: {
            clean: true,
            path: buildDir,
        },
        resolve: {
            extensions: ['.ts', '...'],
        },
        module: {
            rules: [
                {
                    test: /\.ts$/,
                    use: { loader: 'ts-loader' },
                },
                {
                    test: /\.(html|css)$/,
                    type: 'asset/source',
                },
                {
                    test: /\.(glsl|vert|frag)$/,
                    use: { loader: 'webpack-glsl-loader' },
                },
            ],
        },
        devServer: {
            hot: false,
            liveReload: false,
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
                "Access-Control-Allow-Headers": "X-Requested-With, content-type, Authorization",
            },
        },
        devtool: 'source-map',
    };
}
