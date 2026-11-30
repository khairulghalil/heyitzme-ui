import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Offcanvas, Modal } from "react-bootstrap";
import { useToast, Loader } from "..";
import * as logo from "../../assets/img/logo";
import "./subscription.scss";

function Subscription({ show, onHide, type, selectedPlan }) {
  const { showToast } = useToast();
  const dispatch = useDispatch();
  const [expandedPlans, setExpandedPlans] = useState({});
  const [subscriptionData, setSubscriptionData] = useState([]);
  const [planSelected, setPlanSelected] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmPlanModal, setShowConfirmPlanModal] = useState(false);
  const [planToConfirm, setPlanToConfirm] = useState(null);

  useEffect(() => {
    if (!show) return undefined;

    const scrollY = window.scrollY;
    const body = document.body;
    const html = document.documentElement;
    const previousStyles = {
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
      bodyOverflow: body.style.overflow,
      htmlOverflow: html.style.overflow,
    };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";
    html.style.overflow = "hidden";

    priorityCheck();

    // setPlanSelected({
    //   type: "pro",
    //   title: "Pro Plan",
    //   description: "Paid plan with advanced features.",
    //   badge: "✦",
    //   price: "RM 45",
    //   period: "Per Year",
    //   features: [
    //     "Upload custom logo feature",
    //     "Unlock 2 additional sections",
    //     "Up to 10 font styles to choose",
    //     "Basic Plan features included",
    //   ],
    //   toHide: false,
    // });

    return () => {
      body.style.position = previousStyles.bodyPosition;
      body.style.top = previousStyles.bodyTop;
      body.style.width = previousStyles.bodyWidth;
      body.style.overflow = previousStyles.bodyOverflow;
      html.style.overflow = previousStyles.htmlOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [show]);

  const priorityCheck = () => {
    const subscriptionDataRaw = [
      {
        type: "basic",
        title: "Basic Plan",
        description: "Valid until 16 August 2026",
        badge: "✦",
        price: "RM 35",
        period: "Per Year",
        features: [
          "Custom banner",
          "Unlimited profile sharing",
          "Up to 5 font styles to choose",
          "Custom profile theme",
        ],
        toHide: false,
      },
      {
        type: "pro",
        title: "Pro Plan",
        description: "Paid plan with advanced features.",
        badge: "✦",
        price: "RM 45",
        period: "Per Year",
        features: [
          "Upload custom logo feature",
          "Unlock 2 additional sections",
          "Up to 10 font styles to choose",
          "Basic Plan features included",
        ],
        toHide: false,
      },
      {
        type: "premium",
        title: "Premium Plan",
        description: "Paid plan with advanced features.",
        badge: "♛",
        price: "RM 50",
        period: "Per Year",
        features: [
          "Unlock verified badge",
          "Up to 5 additional sections",
          "Up to 15 font styles to choose",
          "Pro Plan features included",
        ],
        toHide: false,
      },
    ];

    const planConfig = {
      basic: {
        order: ["basic", "pro", "premium"],
        hidden: [],
      },
      pro: {
        order: ["pro", "premium", "basic"],
        hidden: ["basic"],
      },
      premium: {
        order: ["premium", "basic", "pro"],
        hidden: ["basic", "pro"],
      },
    };

    const config = planConfig[selectedPlan] || planConfig.basic;

    const priorityOrder = config.order;

    const rearrangedSubscriptionData = subscriptionDataRaw
      .map((plan) => ({
        ...plan,
        toHide: config.hidden.includes(plan.type),
      }))
      .sort(
        (a, b) => priorityOrder.indexOf(a.type) - priorityOrder.indexOf(b.type),
      );

    setSubscriptionData(rearrangedSubscriptionData);
  };

  const handleConfirmPlan = () => {
    setShowConfirmPlanModal(false);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setPlanSelected(planToConfirm);
    }, 700);
  };

  const onHideCanvas = () => {
    onHide();
    setTimeout(() => setExpandedPlans({}), 300);
  };

  const handleCloseConfirmModal = () => {
    setShowConfirmPlanModal(false);
    setPlanToConfirm(null);
  };

  return (
    <>
      {isLoading && <Loader />}
      <Offcanvas
        show={show}
        onHide={onHideCanvas}
        placement="end"
        className={`subscription-offcanvas w-100 ${type}`}
      >
        <div
          className={`subscription-header d-flex ${planSelected ? "justify-content-between" : "justify-content-end"}`}
        >
          {planSelected && (
            <i
              className="bi bi-arrow-left"
              onClick={() => setPlanSelected(null)}
            ></i>
          )}
          <Offcanvas.Header closeButton closeVariant="white" />
        </div>
        {!planSelected ? (
          <Offcanvas.Body className="subscription-body text-center pt-0">
            <div className="subscription-title d-flex flex-column align-items-center mb-3">
              <span>Subscription Plans</span>
              <img
                className="subscription-logo"
                src={logo.logo}
                alt="HeyItzMe"
              />
              <p>Choose a plan that suits your needs.</p>
            </div>

            {subscriptionData.map((plan) => (
              <div className="subscription-card mb-3" key={plan.type}>
                <div className="subscription-card-header d-flex justify-content-between">
                  <div className="subscription-badge-wrapper">
                    <span className={plan.type}>
                      <i className="badge-icon">{plan.badge}</i> {plan.title}
                    </span>
                    <p>{plan.description}</p>
                  </div>
                  <div className="price-wrapper">
                    <h2 className={type === "update" ? "update-price" : ""}>
                      {plan.price}
                    </h2>
                    {type === "create" && <p>{plan.period}</p>}
                  </div>
                </div>
                <div className="subscription-card-content">
                  <div className="d-flex justify-content-between">
                    <h4 className="text-start fw-bold text-white mt-3">
                      Features
                    </h4>
                    <button
                      className="btn btn-secondary"
                      onClick={() => {
                        setPlanToConfirm(plan);
                        setShowConfirmPlanModal(true);
                      }}
                    >
                      GET
                    </button>
                  </div>
                  <div className="d-flex justify-content-between">
                    <div className="features-wrapper">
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
                        This plan doesn't include the features you're currently
                        using
                      </p>
                    </span>
                  </div>
                )}
              </div>
            ))}
          </Offcanvas.Body>
        ) : (
          <Offcanvas.Body className="subscription-body text-center pt-0">
            <div className="subscription-title d-flex flex-column align-items-center mb-0">
              <span>Payment</span>
              <img
                className="subscription-logo"
                src={logo.logo}
                alt="HeyItzMe"
              />
              <p>Complete payment to activate your subscription</p>
            </div>

            <div className="d-flex justify-content-center">
              <div className="subscription-badge-wrapper payment-badge text-end">
                <span className={planSelected.type}>
                  <i className="badge-icon">{planSelected.badge}</i>{" "}
                  {planSelected.title}
                </span>
              </div>
            </div>

            <div className="subscription-card payment-wrapper mb-3">
              <div className="subscription-card-payment">
                <div className="d-flex referral justify-content-between input-flex mt-4 mb-2">
                  <span className="key-label">Referral Code</span>
                  <div className="d-flex w-100">
                    <input
                      type="text"
                      className="form-control text-uppercase"
                    />
                    <button className="btn btn-primary ms-2 search-ref-btn">
                      <i className="bi bi-search"></i>
                    </button>
                  </div>
                </div>
                <div className="d-flex justify-content-between input-flex mt-2">
                  <span className="key-label align-self-start subs-period">
                    Subscription Period
                  </span>
                  <div className="d-flex w-100 flex-column">
                    <input
                      type="text"
                      className="form-control"
                      value="1 Year 8 Months"
                    />
                    <p className="valid-until">
                      Valid Until <span>16 August 2028</span>
                    </p>
                  </div>
                </div>

                <hr />

                <div className="payment-info-wrapper mt-4">
                  <div className="d-flex justify-content-between payment-info mt-2">
                    <p>Subscription Price</p>
                    <span>RM 25.00 x 1</span>
                  </div>
                  <div className="d-flex justify-content-between payment-info mt-2">
                    <p>Promotion Discount</p>
                    <span>RM 0</span>
                  </div>
                  <div className="d-flex justify-content-between payment-info mt-2">
                    <p>Referral Discount</p>
                    <span>RM 0</span>
                  </div>
                  <div className="d-flex justify-content-between payment-info total-price mt-2">
                    <p>Total Price</p>
                    <span>RM 25.00</span>
                  </div>
                </div>

                <hr />

                <div className="payment-method-wrapper mt-4">
                  <div className="d-flex justify-content-between input-flex mt-2">
                    <span className="key-label align-self-start subs-period">
                      Payment Method
                    </span>
                    <div className="d-flex w-100 flex-column">
                      <input
                        type="text"
                        className="form-control"
                        value="Online Banking"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* <div className="d-flex align-items-center mt-3">
              <input type="checkbox" id="terms" />
              <label htmlFor="terms" className="ms-2">
                I agree to the <a href="#">terms and conditions</a>
              </label>
            </div> */}
          </Offcanvas.Body>
        )}
      </Offcanvas>

      <Modal
        show={showConfirmPlanModal}
        onHide={() => setShowConfirmPlanModal(false)}
        centered
        className="confirmPlanModal"
      >
        <Modal.Body className="confirm-plan-body text-start p-4">
          <div className="d-flex header-wrapper justify-content-between mb-4 pb-3">
            <div className="d-flex">
              <div className="icon me-3">
                <i className="bi bi-info"></i>
              </div>
              <h2 className="modal-app-header align-self-center fw-bold">
                Subscribe
              </h2>
            </div>
            <div className="d-flex justify-content-center">
              <div className="subscription-badge-wrapper confirm-badge text-end">
                {planToConfirm && (
                  <span className={`${planToConfirm.type} mb-0`}>
                    <i className="badge-icon">{planToConfirm.badge}</i>{" "}
                    {planToConfirm.title}
                  </span>
                )}
              </div>
            </div>
          </div>
          <p>Are you sure you want to subscribe to this plan?</p>
          <span>
            <i className="bi bi-exclamation-circle-fill me-2"></i>You cannot
            downgrade your plan once payment is made. You can only downgrade
            your plan on your next renewal.
          </span>
          <div className="d-flex justify-content-center gap-2">
            <button
              className="btn btn-secondary my-2 mt-3"
              onClick={handleCloseConfirmModal}
            >
              No
            </button>
            <button
              className="btn btn-primary my-2 mt-3"
              onClick={handleConfirmPlan}
            >
              Yes
            </button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default Subscription;
