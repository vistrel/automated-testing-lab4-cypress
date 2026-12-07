describe("Math form automation", () => {
  it("Solves the math task and submits the form", () => {
    const alert = cy.stub();

    cy.on("window:alert", alert);

    cy.visit("https://suninjuly.github.io/math.html");

    cy.get("#input_value")
      .invoke("text")
      .then((text) => {
        const x = Number(text.trim());
        const result = Math.log(Math.abs(12 * Math.sin(x)));

        cy.get("#answer").type(String(result));
      });

    cy.get("#robotCheckbox").check().should("be.checked");

    cy.get("#robotsRule").check().should("be.checked");

    cy.get('button[type="submit"]').click();

    cy.wrap(alert).should(
      "have.been.calledWithMatch",
      "Congrats, you've passed the task!",
    );
  });
});
