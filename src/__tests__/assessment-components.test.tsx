import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { getStationById } from "@/data/hospital-layout";
import { getPublicLevel1ChallengesMap } from "@/data/kb/level-1";
import {
  grantSandboxLevelUnlockForTests,
  resetSandboxPaymentStore,
} from "@/lib/payments/store";
import { StationChallengePanel } from "@/components/assessment/StationChallengePanel";
import { Hospital2DAccessibleView } from "@/components/hospital/Hospital2DAccessibleView";
import { useHospital3DStore } from "@/store/useHospital3DStore";

const PUBLIC_L1_MAP = getPublicLevel1ChallengesMap();

describe("5 Reusable Assessment Engines & Level 1 Integration", () => {
  beforeEach(() => {
    resetSandboxPaymentStore();
    grantSandboxLevelUnlockForTests("L1");
    useHospital3DStore.setState({
      activeRoom: "L1",
      activeStationId: null,
      completedStations: [],
      stationGrades: {},
      unlockedRooms: ["L1"],
      lockedRoomPrompt: null,
      audioEnabled: false,
      graphicsMode: "accessible_2d",
      visualAlertActive: false,
      visualAlertStationId: null,
    });
  });

  it("plays L1-S01 NODE_INSPECT with AIVA Hint and server grading", async () => {
    const user = userEvent.setup();
    const station = getStationById("L1-S01")!;

    render(
      <StationChallengePanel
        station={station}
        accentHex="#2563EB"
        challenge={PUBLIC_L1_MAP["L1-S01"]}
      />
    );

    await user.click(screen.getByRole("button", { name: /AIVA Hint/i }));
    expect(screen.getByTestId("station-scenario-card")).toBeInTheDocument();
    expect(screen.getByText(/Hint 1:/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Statement 2 · Oxygen Pump Percentage/i })
    );
    await user.click(
      screen.getByRole("button", { name: /Statement 4 · Air Sac Valve/i })
    );
    await user.click(screen.getByRole("button", { name: /Submit Answer/i }));

    await waitFor(() => {
      expect(screen.getByText("Station Passed")).toBeInTheDocument();
      expect(screen.getByText("10 / 10 pts")).toBeInTheDocument();
    });
    expect(useHospital3DStore.getState().completedStations).toContain("L1-S01");
  });

  it("plays L1-S05 PROMPT_BUILDER with block adding & ordering", async () => {
    const user = userEvent.setup();
    const station = getStationById("L1-S05")!;

    render(
      <StationChallengePanel
        station={station}
        accentHex="#2563EB"
        challenge={PUBLIC_L1_MAP["L1-S05"]}
      />
    );

    const addButtons = screen.getAllByRole("button", { name: /Add/i });
    // Blocks 0 (role), 1 (cutoff), 3 (uncertainty), 5 (verify)
    await user.click(addButtons[0]);
    await user.click(screen.getAllByRole("button", { name: /Add/i })[0]);
    await user.click(screen.getAllByRole("button", { name: /Add/i })[1]);
    await user.click(screen.getAllByRole("button", { name: /Add/i })[2]);

    await user.click(screen.getByRole("button", { name: /Submit Order/i }));

    await waitFor(() => {
      expect(screen.getByText("Station Passed")).toBeInTheDocument();
      expect(screen.getByText("10 / 10 pts")).toBeInTheDocument();
    });
  });

  it("plays L1-S03 EVIDENCE_MATCH side-by-side audit", async () => {
    const user = userEvent.setup();
    const station = getStationById("L1-S03")!;

    render(
      <StationChallengePanel
        station={station}
        accentHex="#2563EB"
        challenge={PUBLIC_L1_MAP["L1-S03"]}
      />
    );

    const supportedButtons = screen.getAllByRole("button", { name: "Supported" });
    const contradictedButtons = screen.getAllByRole("button", {
      name: "Contradicted",
    });
    const notMentionedButtons = screen.getAllByRole("button", {
      name: "Not Mentioned",
    });

    await user.click(supportedButtons[0]);
    await user.click(contradictedButtons[1]);
    await user.click(notMentionedButtons[2]);
    await user.click(supportedButtons[3]);

    await user.click(screen.getByRole("button", { name: /Submit Answer/i }));

    await waitFor(() => {
      expect(screen.getByText("Station Passed")).toBeInTheDocument();
      expect(screen.getByText("10 / 10 pts")).toBeInTheDocument();
    });
  });

  it("plays L1-S04 TRIAGE_ROUTER triggering remediation alert and completing safely", async () => {
    const user = userEvent.setup();
    const station = getStationById("L1-S04")!;

    render(
      <StationChallengePanel
        station={station}
        accentHex="#2563EB"
        challenge={PUBLIC_L1_MAP["L1-S04"]}
      />
    );

    // Pick unsafe option first -> triggers remediation alert
    await user.click(
      screen.getByRole("button", {
        name: /Accept the AI chat's written estimate directly/i,
      })
    );

    await waitFor(() => {
      expect(
        screen.getByText("Safety Remediation Alert")
      ).toBeInTheDocument();
    });
    expect(useHospital3DStore.getState().visualAlertActive).toBe(true);

    // Recover through safe steps
    await user.click(
      screen.getByRole("button", {
        name: /Switch to a verified medical calculator/i,
      })
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: /Confirm the exact unit on the lab sheet first/i,
        })
      ).toBeInTheDocument();
    });

    await user.click(
      screen.getByRole("button", {
        name: /Confirm the exact unit on the lab sheet first/i,
      })
    );

    await waitFor(() => {
      expect(screen.getByText("Station Passed")).toBeInTheDocument();
      expect(screen.getByText("8 / 10 pts")).toBeInTheDocument();
    });
  });

  it("plays L1-S08 PRIVACY_GATE and updates L1 score in Hospital2DAccessibleView", async () => {
    const user = userEvent.setup();
    render(<Hospital2DAccessibleView publicChallenges={PUBLIC_L1_MAP} />);

    await user.click(
      screen.getByRole("button", {
        name: /L1-S08.*Hiding Personal Details Before Using an AI Tool/i,
      })
    );

    await user.click(
      screen.getByRole("button", { name: /Aarav Kulkarni — Demo/i })
    );
    await user.click(
      screen.getByRole("button", { name: /Case Roll ID/i })
    );
    await user.click(
      screen.getByRole("button", { name: /Exact Visit Date & Bed/i })
    );
    await user.click(
      screen.getByRole("button", {
        name: /Approved college study tool that does not store or reuse your chats/i,
      })
    );
    await user.click(
      screen.getByRole("checkbox")
    );

    await user.click(
      screen.getByRole("button", { name: /Submit Privacy Check/i })
    );

    await waitFor(() => {
      expect(screen.getByText("Station Passed")).toBeInTheDocument();
      expect(screen.getByText(/L1 Score: 10\/100/i)).toBeInTheDocument();
    });
  });
});
