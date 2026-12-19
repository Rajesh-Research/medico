import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HospitalShell } from "@/components/hospital/HospitalShell";
import { useHospital3DStore } from "@/store/useHospital3DStore";

vi.mock("@/components/hospital/HospitalCanvas3D", () => {
  return {
    default: function MockWebGLCanvas({
      onWebGLUnavailable,
    }: {
      onWebGLUnavailable: (reason: string) => void;
    }) {
      React.useEffect(() => {
        onWebGLUnavailable(
          "WebGL graphics acceleration is disabled (--use-gl=disabled)."
        );
      }, [onWebGLUnavailable]);

      return <div data-testid="mock-webgl-probe" />;
    },
  };
});

function createNoop2DContext(): CanvasRenderingContext2D {
  const gradientStub = {
    addColorStop: vi.fn(),
  } as unknown as CanvasGradient;

  return {
    setTransform: vi.fn(),
    createRadialGradient: vi.fn(() => gradientStub),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    arcTo: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    measureText: vi.fn(() => ({ width: 48 }) as TextMetrics),
    fillText: vi.fn(),
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineCap: "butt",
    font: "",
    textAlign: "left",
    textBaseline: "alphabetic",
    shadowColor: "",
    shadowBlur: 0,
  } as unknown as CanvasRenderingContext2D;
}

describe("Dual-Engine 3D Hospital (WebGL -> Software 3D Compatibility)", () => {
  const originalGetContext = HTMLCanvasElement.prototype.getContext;

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = vi.fn((contextId: string) => {
      if (contextId === "2d") {
        return createNoop2DContext();
      }
      return null;
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    useHospital3DStore.setState({
      activeRoom: "lobby",
      activeStationId: null,
      completedStations: [],
      stationGrades: {},
      unlockedRooms: ["L1"],
      lockedRoomPrompt: null,
      audioEnabled: false,
      graphicsMode: "high_3d",
      sceneTheme: "carbon_dark",
      visualAlertActive: false,
      visualAlertStationId: null,
    });
  });

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    vi.restoreAllMocks();
  });

  it("renders Software 3D Compatibility Canvas instead of forcing 2D view when WebGL is disabled, and allows switching to/from 2D Accessible", async () => {
    const user = userEvent.setup();

    render(
      <HospitalShell
        initialPrefs={{
          graphicsMode: "high_3d",
          unlockedRooms: ["L1"],
        }}
      />
    );

    const softCanvas = await waitFor(() =>
      screen.getByTestId("hospital-software-3d-canvas")
    );
    expect(softCanvas).toBeInTheDocument();
    expect(softCanvas).toHaveAttribute("data-engine", "software-3d");
    expect(screen.getByTestId("software-3d-pill")).toHaveTextContent(
      "3D Compatibility"
    );
    expect(
      screen.queryByText(/Switched to 2D Accessible View/i)
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "2D Accessible" }));
    expect(
      screen.queryByTestId("hospital-software-3d-canvas")
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Neural-DNA Progress Helix/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "High 3D" }));
    await waitFor(() =>
      expect(
        screen.getByTestId("hospital-software-3d-canvas")
      ).toBeInTheDocument()
    );
  });
});
