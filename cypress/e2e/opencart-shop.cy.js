const storeUrl = "https://demo.opencart.cn/";

function searchProduct(name) {
  cy.get('#search input[name="search"]').clear().type(name);

  cy.get("#search button").click();

  cy.location("href").should((href) => {
    const url = new URL(href);

    expect(url.searchParams.get("route")).to.equal("product/search");

    expect(url.searchParams.get("search")).to.equal(name);
  });
}

function addProductToCart() {
  cy.contains("#content a", /^MacBook$/).click();

  cy.get("#content h1").should("have.text", "MacBook");

  cy.get("#input-quantity").clear().type("1");

  cy.get("#button-cart").click();

  cy.get("#alert .alert-success")
    .should("be.visible")
    .and("contain.text", "MacBook");

  cy.visit(storeUrl + "index.php?route=checkout/cart&language=en-gb");

  cy.get("#content h1").should("contain.text", "Shopping Cart");
}

describe("OpenCart shop functionality", () => {
  beforeEach(() => {
    cy.visit(storeUrl);
  });

  it("Finds an existing product", () => {
    searchProduct("MacBook");

    cy.contains("#content a", /^MacBook$/).should("be.visible");
  });

  it("Shows no results for a nonexistent product", () => {
    searchProduct("UnknownProductXYZ123");

    cy.get("#content").should(
      "contain.text",
      "There is no product that matches the search criteria.",
    );
  });

  it("Adds a product to the shopping cart", () => {
    addProductToCart();

    cy.contains("#content tbody tr", "MacBook")
      .should("be.visible")
      .find('input[name="quantity"]')
      .should("have.value", "1");
  });

  it("Removes a product from the shopping cart", () => {
    addProductToCart();

    cy.contains("#content tbody tr", "MacBook")
      .find('button[title="Remove"]')
      .should("be.visible")
      .click();

    cy.get("#content").should("contain.text", "Your shopping cart is empty");

    cy.contains("#content a", /^MacBook$/).should("not.exist");
  });
});
