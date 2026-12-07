const storeUrl = "https://demo.opencart.cn/";
const sitemapUrl =
  storeUrl + "index.php?route=information/sitemap&language=en-gb";

function getLinks(elements, routes) {
  const links = [...elements]
    .map((element) => element.href)
    .filter((href) => {
      const url = new URL(href);

      return (
        url.origin === new URL(storeUrl).origin &&
        routes.includes(url.searchParams.get("route"))
      );
    });

  return [...new Set(links)];
}

function checkPage(href) {
  const expected = new URL(href);

  cy.visit(href);

  cy.location("href").should((currentHref) => {
    const current = new URL(currentHref);

    ["route", "path", "product_id", "information_id"].forEach((param) => {
      if (expected.searchParams.has(param)) {
        expect(current.searchParams.get(param)).to.equal(
          expected.searchParams.get(param),
        );
      }
    });
  });

  cy.get("#content").should("be.visible");

  cy.get("#content h1, #content h2, #content h3")
    .filter(":visible")
    .should("not.be.empty");

  cy.get("#content").should("not.contain.text", "Page Not Found");
}

describe("OpenCart navigation", () => {
  it("Opens the home page", () => {
    cy.visit(storeUrl);

    cy.get("#content").should("be.visible");
    cy.contains("Featured").should("be.visible");
  });

  it("Opens all categories and subcategories from the sitemap", () => {
    cy.visit(sitemapUrl);

    cy.get("#content a[href]").then((elements) => {
      const links = getLinks(elements, ["product/category"]);

      expect(links.length).to.be.at.least(8);

      cy.log(`Categories found: ${links.length}`);

      links.forEach((href) => {
        checkPage(href);
      });
    });
  });

  it("Opens public pages and featured products", () => {
    cy.visit(storeUrl);

    cy.get("a[href]").then((elements) => {
      const links = getLinks(elements, [
        "information/information",
        "information/contact",
        "information/sitemap",
        "product/manufacturer",
        "product/special",
        "product/product",
        "account/register",
        "account/login",
        "account/returns.add",
        "checkout/voucher",
      ]);

      expect(links.length).to.be.at.least(10);

      cy.log(`Public pages found: ${links.length}`);

      links.forEach((href) => {
        checkPage(href);
      });
    });
  });

  it("Opens the shopping cart", () => {
    cy.visit(storeUrl + "index.php?route=checkout/cart&language=en-gb");

    cy.get("#content h1").should("contain.text", "Shopping Cart");
    cy.get("#content").should("contain.text", "Your shopping cart is empty");
  });
});
