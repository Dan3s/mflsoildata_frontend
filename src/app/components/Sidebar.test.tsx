import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import en from "@/messages/en.json";
import Sidebar from "./Sidebar";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));
vi.mock("@/app/components/Logo", () => ({ default: () => null }));
vi.mock("@/app/components/PartnerLogo", () => ({ default: () => null }));

const HINT = en.nav.lockedHint;

const renderSidebar = (roles: string[]) =>
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <Sidebar roles={roles} userName="Test User" primaryRole="Viewer" logoutAction={async () => {}} />
    </NextIntlClientProvider>,
  );

const link = (name: string) => screen.queryByRole("link", { name });
const locked = (name: string) => screen.queryByRole("button", { name: new RegExp(`^${name}\\.`) });

describe("Sidebar", () => {
  it("lets a viewer open the dashboard, the map and the explorer", () => {
    renderSidebar(["viewer"]);
    for (const name of ["Dashboard", "Geographic Map", "Visualization"]) {
      expect(link(name)).toBeInTheDocument();
    }
  });

  it("shows every other section to a viewer, locked rather than hidden", () => {
    renderSidebar(["viewer"]);
    for (const name of ["Upload Data", "Download Data", "Traceability", "Users"]) {
      expect(link(name)).not.toBeInTheDocument();
      expect(locked(name)).toHaveAttribute("aria-disabled", "true");
    }
  });

  it("explains how to get access when the mouse is over a locked section, and only then", async () => {
    renderSidebar(["viewer"]);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    await userEvent.hover(locked("Download Data")!);
    expect(screen.getByRole("tooltip")).toHaveTextContent(HINT);
    await userEvent.unhover(locked("Download Data")!);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("opens Upload and Download for an editor, and leaves the review and admin sections locked", () => {
    renderSidebar(["editor"]);
    expect(link("Upload Data")).toBeInTheDocument();
    expect(link("Download Data")).toBeInTheDocument();
    expect(locked("Traceability")).toBeInTheDocument();
    expect(locked("Users")).toBeInTheDocument();
  });

  it("opens everything for an admin", () => {
    renderSidebar(["admin"]);
    for (const name of ["Dashboard", "Geographic Map", "Visualization", "Upload Data", "Download Data", "Traceability", "Users"]) {
      expect(link(name)).toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: /\.\s/ })).not.toBeInTheDocument();
  });
});
