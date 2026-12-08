import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LangProvider } from "./LangProvider";
import { T } from "./T";

describe("T", () => {
  it("renders the route language with its i18n hooks", () => {
    const { container } = render(
      <LangProvider lang="pt">
        <T as="h1" k="x4.h1" fx="scramble" className="hero-h1" />
      </LangProvider>,
    );
    const h1 = container.querySelector("h1");
    expect(h1?.dataset.i18n).toBe("x4.h1");
    expect(h1?.dataset.fx).toBe("scramble");
    expect(h1?.className).toBe("hero-h1");
    expect(h1?.innerHTML).toBe(
      '<span class="ln">Desenvolvedor full-stack.</span> <span class="ln">Meço duas vezes, <em>construo uma só</em>.</span>',
    );
  });
});
