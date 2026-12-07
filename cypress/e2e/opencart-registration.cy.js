describe("OpenCart registration", () => {
  it("Registers a customer and checks account pages", () => {
    const email = `lab4.${Date.now()}@example.com`;
    const password = "TestLab4@2026";

    cy.visit(
      "https://demo.opencart.cn/index.php?route=account/register&language=en-gb",
    );

    cy.get("#content h1").should("have.text", "Register Account");

    cy.get("#input-firstname").type("Test");
    cy.get("#input-lastname").type("Student");
    cy.get("#input-email").type(email);

    cy.get("#input-password").type(password, {
      log: false,
    });

    cy.get('input[name="agree"]').check().should("be.checked");

    cy.get('#form-register button[type="submit"]').click();

    cy.location("search", { timeout: 15000 }).should(
      "include",
      "route=account/success",
    );

    cy.get("#content h1").should("have.text", "Your Account Has Been Created!");

    cy.get("#content").should("contain.text", "successfully created");

    cy.log(`Registered customer: ${email}`);

    cy.contains("#content a", "Continue").click();

    cy.location("search").should("include", "route=account/account");

    cy.contains("#content h2", "My Account").should("be.visible");

    cy.get("#content a[href]").then((elements) => {
      const links = [...elements]
        .map((element) => element.href)
        .filter((href) => {
          const url = new URL(href);
          const route = url.searchParams.get("route");

          return (
            url.origin === "https://demo.opencart.cn" &&
            route &&
            route.startsWith("account/") &&
            route !== "account/logout"
          );
        });

      const uniqueLinks = [...new Set(links)];

      expect(uniqueLinks.length).to.be.at.least(5);

      cy.log(`Account pages found: ${uniqueLinks.length}`);

      uniqueLinks.forEach((href) => {
        const expectedRoute = new URL(href).searchParams.get("route");

        cy.visit(href);

        cy.location("href").should((currentHref) => {
          const currentRoute = new URL(currentHref).searchParams.get("route");

          expect(currentRoute).to.equal(expectedRoute);
        });

        cy.get("#content").should("be.visible");

        cy.get("#content h1, #content h2")
          .filter(":visible")
          .should("not.be.empty");

        cy.get("#content").should("not.contain.text", "Page Not Found");
      });
    });
  });
});
