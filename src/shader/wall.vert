#version 300 es
precision mediump float;

in vec2 a_basePos;
in vec3 a_instanceStart;
in vec3 a_instanceEnd;
in vec3 a_instanceColor;

uniform mat4 u_viewProjection;

out vec3 v_color;

void main()
{
    vec3 pos = vec3(
        mix(a_instanceStart.x, a_instanceEnd.x, a_basePos.x),
        mix(a_instanceStart.y, a_instanceEnd.y, a_basePos.x),
        mix(a_instanceStart.z, a_instanceEnd.z, a_basePos.y)
    );
    gl_Position = u_viewProjection * vec4(pos, 1.0);
    v_color = a_instanceColor;
}
