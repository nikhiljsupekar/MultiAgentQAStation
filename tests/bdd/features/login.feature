Feature: User Login
  Login behavior on automationexercise.com.
  Mirrors the acceptance criteria and test cases covered under Jira story
  SCRUM-1 (see qa-artifacts/SCRUM-1/02-test-cases.md), rewritten as Gherkin
  scenarios to demonstrate BDD-style test authoring alongside the existing
  Page Object Model.

  Scenario: Valid login reaches the authenticated state
    Given I have a freshly registered account
    When I log in with my registered credentials
    Then I should be logged in

  Scenario: Login fails with an incorrect password
    When I log in with email "test@test.com" and password "ThisIsDefinitelyWrong123!"
    Then I should see a login error
    And I should not be logged in

  Scenario: Login fails for an unregistered email
    When I log in with an unregistered email and password "AnyPassword123!"
    Then I should see a login error
    And I should not be logged in

  Scenario Outline: Login is blocked when required fields are missing
    When I log in with email "<email>" and password "<password>"
    Then I should not be logged in

    Examples:
      | email          | password          |
      |                |                   |
      | test@test.com  |                   |
      |                | SomePassword123!  |
