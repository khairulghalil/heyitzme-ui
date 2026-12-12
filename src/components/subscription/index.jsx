import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Offcanvas } from "react-bootstrap";
import moment from "moment";
import { useToast, Loader } from "..";
import { PlanList, PaymentView, ConfirmPlanModal } from "./components";
import "./subscription.scss";

function Subscription({
  show,
  onHide,
  type,
  selectedPlan,
  currentPlan,
  startedAt,
  validUntil,
}) {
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

  const proratePrice = (subsData) => {
    const yearSubcribed = moment(validUntil).diff(moment(startedAt), "years");
    const currentPrice =
      Number(subsData.find((sub) => sub.type === currentPlan)?.price) *
      yearSubcribed;

    subsData.map((subsRaw) => {
      const newPrice = Number(subsRaw.price * yearSubcribed);
      const totalDays = moment(validUntil).diff(moment(startedAt), "days");
      const remainingDays = Math.max(
        0,
        moment(validUntil).startOf("day").diff(moment().startOf("day"), "days"),
      );

      const priceDifference = newPrice - currentPrice;

      const upgradeFee =
        ((priceDifference * remainingDays) / totalDays)
          .toFixed(2)
          .slice(0, -1) + "0";

      subsRaw.price = upgradeFee;
      subsRaw.period = `Until ${moment(validUntil).format("DD MMM YYYY")}`;
    });

    return subsData;
  };

  const priorityCheck = () => {
    const subscriptionDataRaw = [
      {
        type: "basic",
        title: "Basic Plan",
        description: "Valid until 16 August 2026",
        badge: "✦",
        price: "35",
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
        price: "45",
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
        price: "50",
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

    if (type === "update") {
      const updatedSubscriptionData = proratePrice(rearrangedSubscriptionData);
      setSubscriptionData(updatedSubscriptionData);
      return;
    }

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
          <PlanList
            subscriptionData={subscriptionData}
            expandedPlans={expandedPlans}
            setExpandedPlans={setExpandedPlans}
            type={type}
            onSelectPlan={(plan) => {
              setPlanToConfirm(plan);
              setShowConfirmPlanModal(true);
            }}
            validUntil={validUntil}
          />
        ) : (
          <PaymentView planSelected={planSelected} type={type} />
        )}
      </Offcanvas>

      <ConfirmPlanModal
        show={showConfirmPlanModal}
        plan={planToConfirm}
        onClose={handleCloseConfirmModal}
        onConfirm={handleConfirmPlan}
      />
    </>
  );
}

export default Subscription;
