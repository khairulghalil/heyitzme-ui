import { Offcanvas } from "react-bootstrap";
import * as logo from "../../../assets/img/logo";

function PlanList({
  subscriptionData,
  expandedPlans,
  setExpandedPlans,
  type,
  onSelectPlan,
}) {
  return (
    <Offcanvas.Body className="subscription-body text-center pt-0">
      <div className="subscription-title d-flex flex-column align-items-center mb-3">
        <span>Subscription Plans</span>
        <img className="subscription-logo" src={logo.logo} alt="HeyItzMe" />
        <p>Choose a plan that suits your needs.</p>
      </div>

      {subscriptionData.map((plan) => (
        <div className="subscription-card mb-3" key={plan.type}>
          <div className="subscription-card-header d-flex justify-content-between">
            <div className="subscription-badge-wrapper">
              <span
                className={plan.type + (plan.toHide ? " to-hide" : "")}
                onClick={() => onSelectPlan(plan)}
              >
                <i className="badge-icon">{plan.badge}</i> {plan.title}
              </span>
              <p>{plan.description}</p>
            </div>
            <div className="price-wrapper">
              {type === "update" && (
                <>
                  {" "}
                  <h2>RM {plan.upgradePrice}</h2>
                  <p>Until {plan.upgradePeriod}</p>
                </>
              )}
              {type === "create" && (
                <>
                  <h2>RM {plan.price}</h2>
                  <p>{plan.period}</p>
                </>
              )}
            </div>
          </div>
          <div className="subscription-card-content">
            <div className="d-flex justify-content-between">
              <h4 className="text-start fw-bold text-white mt-3">Features</h4>
              <button
                className="btn btn-secondary"
                onClick={() => onSelectPlan(plan)}
              >
                GET
              </button>
            </div>
            <div className="d-flex justify-content-between">
              <div
                className="features-wrapper"
                onClick={() =>
                  setExpandedPlans((previous) => ({
                    ...previous,
                    [plan.type]: !previous[plan.type],
                  }))
                }
              >
                {plan.features
                  .slice(0, expandedPlans[plan.type] ? undefined : 2)
                  .map((feature, index) => (
                    <p key={index}>
                      <i className="bi bi-check-all"></i> {feature}
                    </p>
                  ))}
              </div>
              {plan.features.length > 2 && (
                <button
                  type="button"
                  className="feature-toggle align-self-end"
                  aria-expanded={!!expandedPlans[plan.type]}
                  onClick={() =>
                    setExpandedPlans((previous) => ({
                      ...previous,
                      [plan.type]: !previous[plan.type],
                    }))
                  }
                >
                  {expandedPlans[plan.type] ? "Hide" : "Show more"}
                </button>
              )}
            </div>
          </div>
          {plan.toHide && (
            <div className="content-overlay d-flex align-items-center justify-content-center px-2">
              <span>
                <p>
                  This plan doesn't include the features you're currently using
                </p>
              </span>
            </div>
          )}
        </div>
      ))}
    </Offcanvas.Body>
  );
}

export default PlanList;
