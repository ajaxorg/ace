@these @_are_ @tags
Feature: Serve coffee
  Coffee should not be served until paid for
  Coffee should not be served until the button has been pressed
  If there is no coffee left then money should be refunded
  
  Scenario Outline: Eating
    Given there are <start> cucumbers
    When I eat <eat> cucumbers
    Then I should have <left> cucumbers

    Examples:
      | start | eat | left |
      |  12   |  5  |  7   |
      |  @20  |  5  |  15  |    

  Scenario: Buy last coffee
    Given there are 1 coffees left in the machine
    And I have deposited 1$ 
    When I press the coffee button
    Then I should be served a "coffee"
    
  Rule: Coffee is served only after payment

    Example: No money deposited
      Given I have not deposited any money
      When I press the coffee button
      Then no coffee is served

    Scenario Template: Pay for coffee
      Given I have deposited <amount>
      When I press the coffee button
      Then I should get <result>

      Scenarios:
        | amount | result  |
        | 1      | coffee  |
        | 0      | nothing |

  # this a comment
  
  """
  this is a 
  pystring
  """