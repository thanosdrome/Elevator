export type Floor = number;

export type Direction = "up" | "down" | "idle";
export type ElevatorState = "idle" | "moving" | "loading";

export interface LiftRequest {
    from: Floor;
    to: Floor;
    direction: Direction;
    timestamp: number;
}

export interface Elevator {
    currentFloor: Floor;
    targetFloors: Floor[];
    direction: Direction;
    state: ElevatorState;
}

export interface ElevatorSystemState {
    elevator: Elevator;
    pendingRequests: LiftRequest[];
    time: number;
}

export type ElevatorAction =
    | { type: "ADD_REQUEST"; payload: LiftRequest }
    | { type: "CALL_FLOOR"; payload: { floor: Floor; direction: Direction } }
    | { type: "SELECT_DESTINATION"; payload: Floor }
    | { type: "MOVE_ELEVATOR" }
    | { type: "ARRIVE_FLOOR"; payload: Floor }
    | { type: "STEP_TIME" };
