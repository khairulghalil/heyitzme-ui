import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef, use } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Form, Modal, OverlayTrigger, Popover } from "react-bootstrap";
import {
  selectProfile,
  selectUpdProfileLoading,
} from "../../store/profile/selectors";
import { updateProfile } from "../../store/profile/actions";
import {
  applyTheme,
  isAuthenticated,
  getCroppedImageFile,
  proRatePrice,
} from "../../utils";
import { subscriptionPlan } from "../../constants";
import {
  Footer,
  ConfirmModal,
  Loader,
  useToast,
  BackButton,
  Subscription,
  BasicBadge,
  ProBadge,
  PremiumBadge,
} from "../../components";
import {
  ContactCard,
  SocialMediaCard,
  AdditionalSectionCard,
  ThemeCard,
  PhotoCropModal,
} from "./components";
import Profiles from "../profiles";
import { bannerThumbnail } from "../../constants";
import "./profile-builder.scss";

function ProfileBuilder({ type }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const username = useParams().username;
  const editScrollPosition = useRef(0);
  const photoInputRef = useRef(null);
  const bannerInputRef = useRef(null);
  const logoInputRef = useRef(null);
  const bannerPreviewRef = useRef(null);
  const planAlertRef = useRef(null);
  const planAlertAnimationRef = useRef(null);

  const profile = useSelector(selectProfile);
  const updLoading = useSelector(selectUpdProfileLoading);

  const [builderProfile, setBuilderProfile] = useState(null);
  const [selectedThemePlan, setSelectedThemePlan] = useState("basic");
  const [selectedAdditionalSectionPlan, setSelectedAdditionalSectionPlan] =
    useState("basic");
  const [selectedPlan, setSelectedPlan] = useState("basic");
  const [profilePictureUrl, setProfilePictureUrl] = useState("");
  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [bannerBgUrl, setBannerBgUrl] = useState("");
  const [bannerFile, setBannerFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [bannerCropAspect, setBannerCropAspect] = useState(16 / 5);
  const [cropTarget, setCropTarget] = useState("photo");
  const [cropImageSrc, setCropImageSrc] = useState(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const [modalText, setModalText] = useState({ title: "", text: "" });
  const [action, setAction] = useState(null);
  const [showCard, setShowCard] = useState(false);
  const [showContactList, setShowContactList] = useState(false);
  const [showSocMedList, setShowSocMedList] = useState(false);
  const [showAdditionalSectionList, setShowAdditionalSectionList] =
    useState(false);
  const [showThemeList, setShowThemeList] = useState(false);
  const [subscriptionPrice, setSubscriptionPrice] = useState({});

  const isDefaultBanner =
    !builderProfile?.bannerBg ||
    builderProfile.bannerBg.startsWith("banners/default/");
  const isCustomBanner =
    !!bannerFile || (!!builderProfile?.bannerBg && !isDefaultBanner);
  const bannerPreset =
    bannerThumbnail.find(
      (banner) => banner.path === builderProfile?.bannerBg,
    ) || bannerThumbnail.find((banner) => banner.name === "Circuit");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    const newValue = type === "checkbox" ? checked : value;
    const keys = name.split(".");

    setBuilderProfile((prev) => {
      const updated = { ...prev };
      let current = updated;

      keys.forEach((key, index) => {
        if (index === keys.length - 1) {
          current[key] = newValue;
        } else {
          const nextKey = keys[index + 1];
          const currentValue = current[key];
          current[key] = Array.isArray(currentValue)
            ? [...currentValue]
            : {
                ...(currentValue ||
                  (Number.isInteger(Number(nextKey)) ? [] : {})),
              };

          current = current[key];
        }
      });

      return updated;
    });
  };

  const handlePhotoChange = (e, target = "photo") => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    setCropTarget(target);
    setCropImageSrc(URL.createObjectURL(file));
    setShowCropModal(true);
    e.target.value = "";
  };

  const handleBannerSelect = ({ path, src }) => {
    setBannerFile(null);
    setBannerBgUrl(src);
    setBuilderProfile((prev) => ({
      ...prev,
      bannerBg: path,
      bannerBgCustom: false,
      bannerBlobUrl: null,
    }));
  };

  const handleCropCancel = () => {
    setShowCropModal(false);
    setCropImageSrc(null);
  };

  const handleCropSave = async (croppedAreaPixels) => {
    if (cropTarget === "banner") {
      const bannerVer = builderProfile?.bannerBgVer + 1 || 1;
      const filename = `${username}-banner-${bannerVer}.png`;
      const file = await getCroppedImageFile(
        cropImageSrc,
        croppedAreaPixels,
        filename,
        1200,
      );
      const blobUrl = URL.createObjectURL(file);

      setBannerFile(file);
      setBannerBgUrl(blobUrl);
      setShowCropModal(false);
      setBuilderProfile({
        ...builderProfile,
        bannerBg: filename,
        bannerBgVer: bannerVer,
        bannerBgCustom: true,
        bannerBlobUrl: blobUrl,
      });
      setCropImageSrc(null);
      return;
    }

    if (cropTarget === "logo") {
      const logoVer = builderProfile?.logoImageVer + 1 || 1;
      const filename = `${username}-logo-${logoVer}.png`;
      const file = await getCroppedImageFile(
        cropImageSrc,
        croppedAreaPixels,
        filename,
        600,
      );
      const blobUrl = URL.createObjectURL(file);

      setLogoFile(file);
      setShowCropModal(false);
      setBuilderProfile({
        ...builderProfile,
        logoImage: filename,
        logoImageVer: logoVer,
        logoBlobUrl: blobUrl,
        theme: {
          ...builderProfile.theme,
          logoEnable: true,
        },
      });
      setCropImageSrc(null);
      return;
    }

    const imgVer = builderProfile?.profileImageVer + 1 || 1;
    const filename = `${username}-${imgVer}.png`;
    const file = await getCroppedImageFile(
      cropImageSrc,
      croppedAreaPixels,
      filename,
    );

    setProfilePictureFile(file);
    setProfilePictureUrl(URL.createObjectURL(file));
    setShowCropModal(false);
    setBuilderProfile({
      ...builderProfile,
      blobUrl: URL.createObjectURL(file),
      profileImage: filename,
      profileImageVer: imgVer,
    });
    setCropImageSrc(null);
  };

  const handleConfirmCancel = () => {
    setModalText({
      title: "Cancel Changes",
      text: "Are you sure you want to cancel the changes? Any unsaved changes will be discarded.",
    });
    setAction(() => handleCancel);
    setShowConfirmModal(true);
  };

  const handleConfirmUpdate = () => {
    if (builderProfile?.plan !== selectedPlan) {
      planAlertAnimationRef.current?.cancel();
      planAlertAnimationRef.current = planAlertRef.current?.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.04)" },
          { transform: "scale(1)" },
        ],
        { duration: 500, easing: "ease-in-out" },
      );
    } else {
      setModalText({
        title: "Confirm Action",
        text: "Are you sure you want to update your profile?",
      });
      setAction(() => handleUpdate);
      setShowConfirmModal(true);
    }
  };

  const handleUpdate = () => {
    setShowConfirmModal(false);

    dispatch(
      updateProfile({
        username,
        data: builderProfile,
        imageFile: profilePictureFile,
        bannerFile,
        logoFile,
      }),
    )
      .unwrap()
      .then(() => {
        showToast("Profile updated", "success");
        navigate(`/${username}`);
      })
      .catch(() => {
        showToast("Failed to update profile", "error");
      });
  };

  const handleCancel = () => {
    setShowConfirmModal(false);
    navigate(`/${username}`);
  };

  useEffect(() => {
    if (type === "edit") {
      const builder = true;

      if (!isAuthenticated(username) || !profile) {
        navigate(`/${username}`);
      }

      if (profile) {
        setBuilderProfile({
          ...profile,
          blobUrl: null,
          bannerBlobUrl: null,
          logoBlobUrl: null,
        });
        setProfilePictureUrl(
          `https://images.heyitzme.com/${profile.profileImage}?v=${profile.profileImageVer}`,
        );
        applyTheme(profile.theme, builder);
        setBannerBgUrl(
          `https://images.heyitzme.com/${profile.bannerBg}?v=${profile.bannerBgVer}`,
        );
      }
    }
  }, []);

  useEffect(() => {
    const banner = bannerPreviewRef.current;
    if (!banner || typeof ResizeObserver === "undefined") return;

    const updateAspect = () => {
      const { width, height } = banner.getBoundingClientRect();
      if (width > 0 && height > 0) setBannerCropAspect(width / height);
    };

    updateAspect();
    const observer = new ResizeObserver(updateAspect);
    observer.observe(banner);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (showCard) {
      window.scrollTo(0, 0);
    } else {
      requestAnimationFrame(() => {
        window.scrollTo(0, editScrollPosition.current);
      });
    }
  }, [showCard]);

  useEffect(() => {
    if (!builderProfile?.plan) return;

    let planUsed = "";
    if (builderProfile?.plan === "basic") {
      planUsed = "basic";
      if (
        selectedThemePlan == "pro" ||
        selectedAdditionalSectionPlan == "pro"
      ) {
        planUsed = "pro";
      }
      if (
        selectedThemePlan == "premium" ||
        selectedAdditionalSectionPlan == "premium"
      ) {
        planUsed = "premium";
      }
    } else if (builderProfile?.plan === "pro") {
      planUsed = "pro";
      if (
        selectedThemePlan == "premium" ||
        selectedAdditionalSectionPlan == "premium"
      ) {
        planUsed = "premium";
      }
    } else if (builderProfile?.plan === "premium") {
      planUsed = "premium";
    }

    if (builderProfile?.plan !== planUsed) {
      const subsPlanRaw = JSON.parse(JSON.stringify(subscriptionPlan));
      const upgradePrice = proRatePrice(
        subsPlanRaw,
        profile?.plan,
        profile?.createdAt,
        profile?.expiresAt,
      ).filter((sub) => sub.type === planUsed);

      setSubscriptionPrice({
        upgradePrice: upgradePrice[0]?.upgradePrice,
        planPrice: upgradePrice[0]?.price,
      });
    }
    setSelectedPlan(planUsed);
  }, [builderProfile?.plan, selectedThemePlan, selectedAdditionalSectionPlan]);

  return (
    <>
      <Loader show={updLoading} showLogo />
      {!showCard && (
        <>
          <span className={`builder-header text-start`}>
            <BackButton action={() => navigate(`/${username}`)} />
          </span>
          <div className="builder-wrapper">
            <div className="builder-card">
              <div
                className={`header-banner ${builderProfile?.bannerBgCustom ? "custom-banner" : "preset-banner"}`}
                ref={bannerPreviewRef}
              >
                {isCustomBanner ? (
                  <img
                    className="banner-background-image"
                    src={bannerBgUrl || undefined}
                    alt=""
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className="banner-pattern"
                    style={{
                      "--banner-mask": `url(${bannerPreset?.src || ""})`,
                    }}
                    aria-hidden="true"
                  />
                )}
                <div className="profile-picture-wrapper">
                  <img
                    id="profile-picture"
                    className="profile-picture rounded-circle img-fluid"
                    alt="Profile"
                    src={profilePictureUrl || null}
                  />
                  <button
                    type="button"
                    className="upload-photo-btn"
                    onClick={() => photoInputRef.current?.click()}
                  >
                    <i className="bi bi-camera-fill"></i>
                  </button>

                  <input
                    type="file"
                    accept="image/*"
                    ref={photoInputRef}
                    className="d-none"
                    onChange={handlePhotoChange}
                  />
                </div>
              </div>

              <div className="form-wrapper">
                <div className="badge-wrapper">
                  {builderProfile?.plan === "basic" && (
                    <BasicBadge text="user" />
                  )}
                  {builderProfile?.plan === "pro" && <ProBadge text="user" />}
                  {builderProfile?.plan === "premium" && (
                    <PremiumBadge text="user" />
                  )}
                </div>
                <div className="form-subtext">
                  <p className="text-muted">
                    <i className="bi bi-check-all"></i>You can use Pro and
                    Premium features for free while editing.
                  </p>
                </div>
                <Form.Group className="mb-3 mt-1" controlId="name">
                  <Form.Label>Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={builderProfile?.name || ""}
                    onChange={handleChange}
                  />
                </Form.Group>
                <Form.Group className="mb-3" controlId="bio">
                  <Form.Label>Bio</Form.Label>
                  <Form.Control
                    type="text"
                    name="bio"
                    value={builderProfile?.bio || ""}
                    onChange={handleChange}
                  />
                </Form.Group>
                <Form.Group className="mb-3" controlId="description">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <Form.Label className="mb-0">Description</Form.Label>
                    <Form.Check
                      type="switch"
                      id="description-toggle"
                      name="description.enable"
                      checked={builderProfile?.description?.enable ?? false}
                      onChange={handleChange}
                      aria-label="Enable description"
                      className="text-end"
                    />
                  </div>
                  <Form.Control
                    as="textarea"
                    name="description.item"
                    value={builderProfile?.description?.item || ""}
                    onChange={handleChange}
                    rows={2}
                    className={
                      builderProfile?.description?.enable ? "" : "d-none"
                    }
                  />
                </Form.Group>
                <Form.Group className="mb-3" controlId="about">
                  <div className="d-flex align-items-center gap-2">
                    <Form.Label className="mb-2">About</Form.Label>
                    <OverlayTrigger
                      trigger="click"
                      placement="right"
                      rootClose
                      overlay={
                        <Popover
                          id="about-formatting-help"
                          className="help-popover"
                        >
                          <Popover.Body className="p-2">
                            Markdown syntax supported
                            <p className="m-0 mt-2">
                              <strong className="me-5">Bold</strong> :{" "}
                              <span className="text-muted ms-2">*text*</span>
                            </p>
                            <p className="m-0">
                              <em className="me-5">Italic</em> :{" "}
                              <span className="text-muted ms-2">_text_</span>
                            </p>
                            <p className="m-0">
                              <strong>
                                <em className="b-italic">Bold Italic</em>
                              </strong>{" "}
                              :{" "}
                              <span className="text-muted ms-2">*_text_*</span>
                            </p>
                          </Popover.Body>
                        </Popover>
                      }
                    >
                      <button
                        type="button"
                        className="info-button"
                        aria-label="About text formatting help"
                      >
                        <i
                          className="bi bi-info-circle mb-2"
                          aria-hidden="true"
                        />
                      </button>
                    </OverlayTrigger>
                  </div>
                  <Form.Control
                    as="textarea"
                    name="about"
                    value={builderProfile?.about || ""}
                    onChange={handleChange}
                    rows={3}
                  />
                </Form.Group>
                <AdditionalSectionCard
                  builderProfile={builderProfile}
                  handleChange={handleChange}
                  onPlanChange={setSelectedAdditionalSectionPlan}
                  showAdditionalSectionList={showAdditionalSectionList}
                  setShowAdditionalSectionList={setShowAdditionalSectionList}
                />
                <ContactCard
                  builderProfile={builderProfile}
                  handleChange={handleChange}
                  showContactList={showContactList}
                  setShowContactList={setShowContactList}
                />
                <SocialMediaCard
                  builderProfile={builderProfile}
                  handleChange={handleChange}
                  showSocMedList={showSocMedList}
                  setShowSocMedList={setShowSocMedList}
                />
                <ThemeCard
                  builderProfile={builderProfile}
                  handleChange={handleChange}
                  onPlanChange={setSelectedThemePlan}
                  bannerThumbnail={bannerThumbnail}
                  handleBannerSelect={handleBannerSelect}
                  bannerInputRef={bannerInputRef}
                  handleBannerFileChange={(e) => handlePhotoChange(e, "banner")}
                  logoInputRef={logoInputRef}
                  handleLogoFileChange={(e) => handlePhotoChange(e, "logo")}
                  showThemeList={showThemeList}
                  setShowThemeList={setShowThemeList}
                />
                <button
                  className="btn btn-primary accent-theme my-4 py-3 w-100"
                  onClick={() => {
                    editScrollPosition.current = window.scrollY;
                    setShowCard(true);
                  }}
                >
                  Preview Card <span className="ms-2 preview-icon">▸</span>
                </button>

                {builderProfile?.plan !== selectedPlan && (
                  <div className="plan-alert mb-3" ref={planAlertRef}>
                    <p>
                      You are currently on the{" "}
                      <span className="text-capitalize fw-bold">
                        {builderProfile?.plan}
                      </span>{" "}
                      plan. Some of the feature you use is only available with
                      the{" "}
                      <span className="text-capitalize fw-bold">
                        {selectedPlan}
                      </span>{" "}
                      plan. You need to upgrade to{" "}
                      <span className="text-capitalize fw-bold">
                        {selectedPlan}
                      </span>{" "}
                      plan to update. Upgrade now for only{" "}
                      <span className="fw-bold">
                        RM {subscriptionPrice?.upgradePrice}
                      </span>{" "}
                      ?
                    </p>

                    <span className="plan-alert-subtext">
                      ** The price above is prorated based on your remaining
                      current plan validity. Normal price of RM{" "}
                      {subscriptionPrice?.planPrice} per year will be charged
                      upon your next renewal.
                    </span>

                    <button
                      className={`btn btn-primary ${selectedPlan === "premium" ? "premium" : "pro"} accent-theme d-block ms-auto mt-4 mb-1`}
                      onClick={() => setShowSubscription(true)}
                    >
                      Upgrade To
                      <span className="text-uppercase fw-bold ms-2">
                        {selectedPlan === "premium" && (
                          <span className="premium-icon">♛</span>
                        )}
                        {selectedPlan === "premium" ? " Premium" : "✦ Pro"}
                      </span>
                    </button>
                  </div>
                )}

                <div className="confirm-section text-center">
                  <button
                    className="btn btn-secondary mt-4 me-2 w-100"
                    onClick={handleConfirmCancel}
                  >
                    Cancel
                  </button>
                  <button
                    className={`btn btn-primary ${builderProfile?.plan !== selectedPlan && "btn-look-disabled"} mt-4 w-100`}
                    onClick={handleConfirmUpdate}
                  >
                    Update
                  </button>
                </div>
              </div>
            </div>
            <Footer />
          </div>
        </>
      )}

      {showCard && (
        <Profiles
          previewData={builderProfile}
          backAction={() => setShowCard(false)}
        />
      )}

      <Subscription
        show={showSubscription}
        onHide={() => setShowSubscription(false)}
        type="update"
        selectedPlan={selectedPlan}
        currentPlan={profile?.plan}
        startedAt={profile?.createdAt}
        validUntil={profile?.expiresAt}
      />

      {/* <Subscription
        show={true}
        onHide={() => setShowSubscription(false)}
        type="create"
        selectedPlan={"basic"}
      /> */}

      <Modal
        show={showConfirmModal}
        onHide={() => setShowConfirmModal(false)}
        centered
        className="confirmModal"
      >
        <ConfirmModal
          title={modalText.title}
          text={modalText.text}
          action={action}
          onClose={() => setShowConfirmModal(false)}
        />
      </Modal>

      <Modal
        show={showCropModal}
        onHide={handleCropCancel}
        centered
        className="photoCropModal"
      >
        <PhotoCropModal
          imageSrc={cropImageSrc}
          onCancel={handleCropCancel}
          onSave={handleCropSave}
          aspect={
            cropTarget === "banner"
              ? bannerCropAspect
              : cropTarget === "logo"
                ? 3
                : 1
          }
          cropShape={cropTarget === "photo" ? "round" : "rect"}
        />
      </Modal>
    </>
  );
}

export default ProfileBuilder;
