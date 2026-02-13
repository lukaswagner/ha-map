export type Wall = {
    angle: number;
    length: number;
    color?: [number, number, number];
}

export type Room = {
    walls: Wall[];
    height: number;
    position: [number, number, number];
    color?: [number, number, number];
}

export type Scene = {
    rooms: Room[];
}
