describe("guest onboarding", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it("keeps the selected companion through the dashboard", () => {
    cy.visit("/login");
    cy.contains("button", "Entrer comme invité").click();
    cy.contains("button", "Je suis une femme").click();
    cy.contains("button", "Continuer sans compte").click();

    cy.location("pathname").should("eq", "/dashboard");
    cy.contains("Bonjour, Invité.").should("be.visible");
    cy.contains("Camille vous accompagne aujourd’hui").should("be.visible");
    cy.contains("Mode invité").should("be.visible");

    cy.contains("button", "Déconnexion").click();
    cy.location("pathname").should("eq", "/login");
  });
});
