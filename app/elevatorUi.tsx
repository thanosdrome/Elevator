"use client";

import { useReducer, useEffect, useRef } from "react";
import { elevatorReducer } from "./elevator/elevatorReducer";
import { initialState } from "./elevator/initialState";
import { Direction } from "@/types/floor";

const FLOORS = [4, 3, 2, 1, 0];

export default function ElevatorUI() {
    const [state, dispatch] = useReducer(elevatorReducer, initialState);
    const stepInterval = useRef<NodeJS.Timeout | null>(null);


    useEffect(() => {
        if (state.elevator.state !== "idle" && !stepInterval.current) {
            stepInterval.current = setInterval(() => {
                dispatch({ type: "STEP_TIME" });
            }, 2000);
        } else if (state.elevator.state === "idle" && stepInterval.current) {
            clearInterval(stepInterval.current);
            stepInterval.current = null;
        }

        return () => {
            if (stepInterval.current) {
                clearInterval(stepInterval.current);
                stepInterval.current = null;
            }
        };
    }, [state.elevator.state]);

    const callElevator = (floor: number, direction: Direction) => {
        dispatch({ type: "CALL_FLOOR", payload: { floor, direction } });
    };

    const selectDestination = (floor: number) => {
        dispatch({ type: "SELECT_DESTINATION", payload: floor });
    };

    return (
        <div style={{
            padding: 40,
            fontFamily: "Inter, system-ui, sans-serif",
            backgroundColor: "#1a1a1a",
            color: "#e0e0e0",
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center"
        }}>
            <h1 style={{ marginBottom: 30, color: "#fff" }}>Modern Elevator Simulation</h1>

            <div style={{ display: "flex", gap: "40px", alignItems: "flex-start" }}>
                {/* Building Shaft */}
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    border: "4px solid #333",
                    borderRadius: "8px",
                    backgroundColor: "#262626",
                    padding: "10px",
                    position: "relative"
                }}>
                    {FLOORS.map((floor) => (
                        <div key={floor} style={{
                            height: "100px",
                            width: "250px",
                            borderBottom: floor === 0 ? "none" : "1px solid #444",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "0 20px"
                        }}>
                            <span style={{ fontSize: "1.2rem", fontWeight: "bold", width: "80px" }}>Floor {floor}</span>

                            {/* Call Buttons */}
                            <div style={{ display: "flex", gap: "8px" }}>
                                {floor < 4 && (
                                    <button
                                        onClick={() => callElevator(floor, "up")}
                                        style={{
                                            ...buttonStyle,
                                            backgroundColor: (state.elevator.targetFloors.includes(floor) && state.elevator.direction === "up") ? "#f39c12" : "#444"
                                        }}
                                    >▲</button>
                                )}
                                {floor > 0 && (
                                    <button
                                        onClick={() => callElevator(floor, "down")}
                                        style={{
                                            ...buttonStyle,
                                            backgroundColor: (state.elevator.targetFloors.includes(floor) && state.elevator.direction === "down") ? "#f39c12" : "#444"
                                        }}
                                    >▼</button>
                                )}
                            </div>

                            {/* Elevator Visualization */}
                            <div style={{ width: "60px", height: "80px", position: "relative" }}>
                                {state.elevator.currentFloor === floor && (
                                    <div style={{
                                        width: "100%",
                                        height: "100%",
                                        backgroundColor: state.elevator.state === "loading" ? "#2ecc71" : "#3498db",
                                        borderRadius: "4px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        transition: "all 0.5s ease",
                                        boxShadow: "0 0 15px rgba(52, 152, 219, 0.5)",
                                        border: "2px solid #fff"
                                    }}>
                                        <span style={{ fontSize: "1.2rem", color: "#fff" }}>
                                            {state.elevator.state === "loading" ? "▆" : "⚲"}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Inside Elevator Panel */}
                <div style={{
                    width: "180px",
                    backgroundColor: "#333",
                    padding: "20px",
                    borderRadius: "12px",
                    boxShadow: "5px 5px 15px rgba(0,0,0,0.3)",
                    border: "2px solid #444"
                }}>
                    <h3 style={{ textAlign: "center", marginTop: 0, color: "#fff" }}>Lift Panel</h3>
                    <div style={{
                        backgroundColor: "#000",
                        padding: "10px",
                        borderRadius: "4px",
                        textAlign: "center",
                        marginBottom: "15px",
                        border: "1px solid #2ecc71",
                        fontFamily: "monospace"
                    }}>
                        <div style={{ fontSize: "1.5rem", color: "#2ecc71" }}>{state.elevator.currentFloor}</div>
                        <div style={{ fontSize: "0.8rem", color: "#2ecc71" }}>{state.elevator.state.toUpperCase()}</div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                        {[0, 1, 2, 3, 4].map((f) => (
                            <button
                                key={f}
                                onClick={() => selectDestination(f)}
                                style={{
                                    ...panelButtonStyle,
                                    backgroundColor: state.elevator.targetFloors.includes(f) ? "#f1c40f" : "#555",
                                    color: state.elevator.targetFloors.includes(f) ? "#000" : "#fff"
                                }}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Debug Info */}
            <div style={{ marginTop: "40px", padding: "20px", backgroundColor: "#262626", borderRadius: "8px", width: "470px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <div><strong>Time:</strong> {state.time}s</div>
                    <div><strong>Direction:</strong> {state.elevator.direction}</div>
                    <div><strong>Status:</strong> {state.elevator.state}</div>
                    <div><strong>Queued:</strong> {state.elevator.targetFloors.join(", ") || "None"}</div>
                </div>
            </div>
        </div>
    );
}

const buttonStyle = {
    width: "35px",
    height: "35px",
    borderRadius: "50%",
    border: "none",
    color: "white",
    cursor: "pointer",
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background-color 0.3s"
};

const panelButtonStyle = {
    padding: "15px",
    borderRadius: "50%",
    border: "2px solid #666",
    fontSize: "1.2rem",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "all 0.2s"
};
