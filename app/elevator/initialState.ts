import { ElevatorSystemState } from "@/types/floor";

export const initialState: ElevatorSystemState = {
    time: 0,
    pendingRequests: [],
    elevator: {
        currentFloor: 0,
        targetFloors: [],
        direction: "idle",
        state: "idle",
    },
};
