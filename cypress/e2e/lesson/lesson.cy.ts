describe("FrenchUp preview lesson", () => {
  beforeEach(() => {
    cy.visit("/lesson/present-indicatif");
  });

  it("loads the lesson and validates a correct answer", () => {
    cy.contains("Le présent de l’indicatif").should("be.visible");
    cy.get('[data-testid="exercise-1"]').should("be.visible");
    cy.get('[data-testid="option-B"]').click();
    cy.get('[data-testid="submit-btn"]').click();
    cy.get('[data-testid="feedback-correct"]').should("contain", "Bonne réponse");
    cy.get('[data-testid="progress-bar"]').should("have.attr", "data-progress", "100");
  });

  it("shows corrective feedback for a wrong answer", () => {
    cy.get('[data-testid="option-A"]').click();
    cy.get('[data-testid="submit-btn"]').click();
    cy.get('[data-testid="feedback-incorrect"]').should("contain", "parlons");
  });

  it("exposes accessible progress and keyboard-focusable controls", () => {
    cy.get('[data-testid="progress-bar"]').should("have.attr", "role", "progressbar");
    cy.get('[data-testid="submit-btn"]').should("be.disabled");
    cy.get('[data-testid="option-B"]').focus().should("have.focus");
  });
});
