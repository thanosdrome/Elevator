'use client'

import {
    ElevatorSystemState,
    ElevatorAction,
    LiftRequest,
    Direction,
} from "@/types/floor";


function getDirection(current: number, target: number): Direction {
    if (target > current) return "up";
    if (target < current) return "down";
    return "idle";
}

function moveOneFloor(current: number, direction: Direction): number {
    if (direction === "up") return current + 1;
    if (direction === "down") return current - 1;
    return current;
}

export function elevatorReducer(state: ElevatorSystemState, action: ElevatorAction): ElevatorSystemState {
    const { elevator } = state;

    switch (action.type) {
        case "CALL_FLOOR": {
            const { floor, direction } = action.payload;


            if (elevator.targetFloors.includes(floor)) return state;

            const newTargets = [...elevator.targetFloors, floor];

            if (elevator.state === "idle") {
                return {
                    ...state,
                    elevator: {
                        ...elevator,
                        targetFloors: newTargets,
                        direction: getDirection(elevator.currentFloor, floor),
                        state: "moving",
                    },
                };
            }

            return {
                ...state,
                elevator: {
                    ...elevator,
                    targetFloors: newTargets,
                },
            };
        }
        case "SELECT_DESTINATION": {
            const destination = action.payload;
            if (elevator.targetFloors.includes(destination)) return state;

            const newTargets = [...elevator.targetFloors, destination];

            if (elevator.state === "idle" || (elevator.state === "loading" && elevator.currentFloor === destination)) {

                if (elevator.currentFloor === destination) return state;

                return {
                    ...state,
                    elevator: {
                        ...elevator,
                        targetFloors: newTargets,
                        direction: getDirection(elevator.currentFloor, destination),
                        state: "moving",
                    },
                };
            }

            return {
                ...state,
                elevator: {
                    ...elevator,
                    targetFloors: newTargets,
                },
            };
        }
        case "ADD_REQUEST": {
            const request: LiftRequest = action.payload;
            const pendingRequests = [...state.pendingRequests, request];

            if (elevator.state === "idle") {
                return {
                    ...state,
                    pendingRequests,
                    elevator: {
                        ...elevator,
                        targetFloors: [request.from],
                        direction: getDirection(elevator.currentFloor, request.from),
                        state: "moving",
                    },
                };
            }

            return {
                ...state,
                pendingRequests,
            };
        }
        case "MOVE_ELEVATOR": {

            if (elevator.state !== "moving") return state;

            const nextFloor = moveOneFloor(elevator.currentFloor, elevator.direction);
            return {
                ...state,
                elevator: {
                    ...elevator,
                    currentFloor: nextFloor,

                }
            }
        }
        case "ARRIVE_FLOOR": {
            const arrivedFloor = action.payload;
            const remainingTargets = elevator.targetFloors.filter(f => f !== arrivedFloor);

            return {
                ...state,
                elevator: {
                    ...elevator,
                    currentFloor: arrivedFloor,
                    targetFloors: remainingTargets,
                    state: "loading",
                    direction:
                        remainingTargets.length > 0
                            ? getDirection(arrivedFloor, remainingTargets[0])
                            : "idle",
                },
            }

        }
        case "STEP_TIME": {
            let nextState = { ...state, time: state.time + 1 };

            const nextTarget = nextState.elevator.targetFloors[0];

            if (nextState.elevator.state === "loading") {
                if (nextTarget !== undefined) {
                    nextState.elevator = {
                        ...nextState.elevator,
                        state: "moving",
                        direction: getDirection(
                            nextState.elevator.currentFloor,
                            nextTarget
                        ),
                    };
                } else {
                    nextState.elevator = {
                        ...nextState.elevator,
                        state: "idle",
                        direction: "idle",
                    };
                }
                return nextState;
            }
            if (nextState.elevator.state === "moving") {
                const moved = elevatorReducer(nextState, { type: "MOVE_ELEVATOR" });

                const target = moved.elevator.targetFloors[0];
                if (target !== undefined && moved.elevator.currentFloor === target) {
                    return elevatorReducer(moved, {
                        type: "ARRIVE_FLOOR",
                        payload: target,
                    });
                }

                return moved;
            }

            return nextState;
        }

        default:
            return state;
    }
}

