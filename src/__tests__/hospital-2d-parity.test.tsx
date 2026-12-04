import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { Hospital2DAccessibleView } from "@/components/hospital/Hospital2DAccessibleView";
import { useHospital3DStore } from "@/store/useHospital3DStore";

describe("2D Accessible Digital Hospital Parity View", () => {
  beforeEach(() => {
    useHospital3DStore.setState({
      activeRoom: "lobby",
      activeStationId: null,
      completedStations: [],
      audioEnabled: false,
      graphicsMode: "accessible_2d",
      unlockedRooms: ["L1"],
    });
    useHospital3DStore.getState().goToLobby();
  });

  it("navigates Lobby -> Room Conduit Map -> Station Inspection -> Audio Toggle", async () => {
    const user = userEvent.setup();
    render(<Hospital2DAccessibleView />);

    expect(screen.getByText("0 / 50 Stations Inspected")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Enter AI Discovery Lab/i })
    ).toBeInTheDocument();

    // Enter Level 1 room
    await user.click(
      screen.getByRole("button", { name: /Enter AI Discovery Lab/i })
    );
    expect(
      screen.getByText("AI Discovery Lab — Connected Conduit Map")
    ).toBeInTheDocument();

    // Focus Station L1-S01 and mark it inspected
    await user.click(
      screen.getByRole("button", { name: /L1-S01.*Probabilistic Token Pedestal/i })
    );
    await user.click(
      screen.getByRole("button", { name: /Mark Station Inspected/i })
    );
    expect(screen.getByText("1 / 50 Stations Inspected")).toBeInTheDocument();

    // Toggle AIVA audio button
    const audioBtn = screen.getByRole("button", { name: /AIVA Voice Off/i });
    await user.click(audioBtn);
    expect(
      screen.getByRole("button", { name: /AIVA Voice On/i })
    ).toHaveAttribute("aria-pressed", "true");

    // Return to Lobby
    await user.click(screen.getByRole("button", { name: /Return to Lobby/i }));
    expect(
      screen.getByText(/Neural-DNA Progress Helix/i)
    ).toBeInTheDocument();
  });
});
