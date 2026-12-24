import type { CSSProperties, HTMLAttributes } from "react";
import glyphs from "./glyphs.json";
import "./font.css";
export type IconName = keyof typeof glyphs;
export const iconNames = Object.keys(glyphs) as IconName[];
export function isIconName(value?: string | null): value is IconName {
 return !!value && Object.hasOwn(glyphs,value);
}
type Props = HTMLAttributes<HTMLSpanElement> & {
  size?: number | string;
  color?: string;
  fill?: string;
  strokeWidth?: number;
  absoluteStrokeWidth?: boolean;
};
export function Icon({
  name,
  size = "1em",
  color,
  fill,
  strokeWidth,
  absoluteStrokeWidth,
  style,
  ...props
}: Props & { name: IconName }) {
  const codes = glyphs[name];
  return (
    <span
      aria-hidden="true"
      {...props}
      style={
        {
          display: "inline-grid",
          verticalAlign: "middle",
          fontFamily: "Freud",
          fontSize: size,
          color: color ?? fill,
          lineHeight: 1,
          fontWeight: 400,
          fontStyle: "normal",
          width: "1em",
          height: "1em",
          ...style,
        } as CSSProperties
      }
    >
      {codes.map((code, i) => (
        <span key={code} style={{ gridArea: "1 / 1", opacity: i ? 0.2 : 1 }}>
          {String.fromCodePoint(code)}
        </span>
      ))}
    </span>
  );
}
function glyph(name: IconName) {
  return function FreudIcon(props: Props) {
    return <Icon name={name} {...props} />;
  };
}
export const VscFilePdf = glyph("file-1");
export const VscFileZip = glyph("file-archive");
export const VscFile = glyph("file-1");
export const LuMoon = glyph("moon");
export const LuSun = glyph("sun");
export const LuArrowLeft = glyph("arrow-left");
export const LuDumbbell = glyph("weight");
export const LuShieldCheck = glyph("shield-check");
export const LuChartNoAxesCombined = glyph("chart-trend-up");
export const LuUsers = glyph("users-two");
export const BsFillCaretDownFill = glyph("chevron-fat-down");
export const BsFillCaretLeftFill = glyph("chevron-fat-left");
export const BsFillCaretUpFill = glyph("chevron-fat-up");
export const BsFillCaretRightFill = glyph("chevron-fat-right");
export const TbBuilding = glyph("building-1");
export const TbCalendarEvent = glyph("calendar-1");
export const TbTicket = glyph("ticket");
export const TbCoin = glyph("paper-money");
export const TbPhoto = glyph("image-1");
export const TbUpload = glyph("arrow-upload");
export const TbChevronLeft = glyph("chevron-fat-left");
export const TbTrash = glyph("trash-1");
export const TbCategory = glyph("shapes-triangle-square-circle");
export const HiOutlineClock = glyph("clock");
export const TbChevronDown = glyph("chevron-fat-down");
export const TbChevronUp = glyph("chevron-fat-up");
export const TbChevronRight = glyph("chevron-fat-right");
export const FaSort = glyph("chevron-up-down");
export const FaSortUp = glyph("sort-ascending");
export const FaSortDown = glyph("sort-descending");
export const CgSpinner = glyph("arrow-repeat-clockwise-1");
export const PiDotOutlineFill = glyph("shape-circle");
export const HiChevronRight = glyph("chevron-fat-right");
export const HiChevronLeft = glyph("chevron-fat-left");
export const HiCheckCircle = glyph("check-circle");
export const HiInformationCircle = glyph("info-circle");
export const HiExclamation = glyph("info-circle");
export const HiXCircle = glyph("close-x-circle");
export const HiOutlineChevronDoubleLeft = glyph("chevron-double-left");
export const HiOutlineDotsHorizontal = glyph("slider-dot-three-horizontal");
export const HiChevronDoubleRight = glyph("chevron-double-right");
export const HiChevronDown = glyph("chevron-fat-down");
export const HiX = glyph("close-x");
export const HiCheck = glyph("check");
export const TbDotsVertical = glyph("slider-dot-three-vertical");
export const TbPlus = glyph("plus");
export const TbSearch = glyph("file-magnifying-glass");
export const TbFileSpreadsheet = glyph("table");
export const TbArrowRight = glyph("arrow-right");
export const HiOutlineCalendar = glyph("calendar-1");
export const TbLayoutGrid = glyph("grid-four");
export const TbList = glyph("list-three-bullet");
export const TbCloudUpload = glyph("cloud-upload-1");
export const TbBallFootball = glyph("basketball");
export const TbBarbell = glyph("weight");
export const TbMapPin = glyph("map-pin-1");
export const TbMenu2 = glyph("menu-right");
export const TbSun = glyph("sun");
export const TbMoon = glyph("moon");
export const TbLogout = glyph("arrow-sign-out-1");
export const TbStar = glyph("star-full");
export const TbDiscount = glyph("percentage-circle");
export const TbWallet = glyph("wallet");
export const TbSpeakerphone = glyph("megaphone");
export const TbCertificate = glyph("seal-check");
export const TbChecklist = glyph("list-three-check");
export const TbAdjustments = glyph("slider-line-three-vertical");
export const TbLayoutDashboard = glyph("dashboard");
export const TbUsers = glyph("users-two");
export const TbUserCheck = glyph("user-check");
export const TbInbox = glyph("mailbox");
export const TbSettings = glyph("slider-line-three-horizontal");
export const TbHistory = glyph("clock");
export const TbShieldCheck = glyph("shield-check");
export const TbKey = glyph("key-1");
export const TbDatabase = glyph("database");
export const TbAdjustmentsHorizontal = glyph("slider-line-three-horizontal");
export const TbStack = glyph("box-cube");
export const TbCircleCheck = glyph("check-circle");
export const TbActivity = glyph("heart-ecg");
export const TbArrowUpLeft = glyph("arrow-up-left-circle");
export const TbTargetArrow = glyph("target-1");
export const TbChartBar = glyph("chart-bar-1");
export const PiPuzzlePieceDuotone = glyph("puzzle");
export const PiSwatchesDuotone = glyph("palette");
export const PiChatDotsDuotone = glyph("chat-dot");
export const PiDesktopDuotone = glyph("tablet");
export const PiFileTextDuotone = glyph("document-fold");
export const PiCompassDuotone = glyph("compass");
export const PiChartPieSliceDuotone = glyph("chart-pie-1");
export const PiUsersDuotone = glyph("users-two");
export const PiPackageDuotone = glyph("box-cube");
export const PiProjectorScreenChartDuotone = glyph("chart-bar-1");
export const PiShoppingCartDuotone = glyph("shopping-cart-1");
export const PiCalendarDuotone = glyph("calendar-1");
export const PiFolderOpenDuotone = glyph("folder-open");
export const PiEnvelopeDuotone = glyph("mailbox");
export const PiUserCircleDuotone = glyph("user");
export const PiSparkleDuotone = glyph("sparkle-1");
export const PiChatCircleDuotone = glyph("chat");
export const PiQuestionDuotone = glyph("question-mark-circle");
export const PiShieldCheckDuotone = glyph("shield-check");
export const PiUserPlusDuotone = glyph("user-plus");
export const PiLockKeyOpenDuotone = glyph("lock-unlocked-1");
export const PiKeyDuotone = glyph("key-1");
export const PiShoppingCartSimpleDuotone = glyph("shopping-cart-1");
export const PiRocketDuotone = glyph("rocket");
export const PiChartBarDuotone = glyph("chart-bar-1");
export const PiMegaphoneDuotone = glyph("megaphone");
export const PiSpeedometerDuotone = glyph("stopwatch");
export const PiLightbulbDuotone = glyph("light-bulb-1");
export const PiKeyholeDuotone = glyph("key-1");
export const PiChatCenteredDotsDuotone = glyph("chat");
export const PiImagesDuotone = glyph("image-2");
export const PiChalkboardSimpleDuotone = glyph("table");
export const PiListChecksDuotone = glyph("list-three-check");
export const PiUserListDuotone = glyph("user");
export const PiListStarDuotone = glyph("star-full");
export const PiFileMagnifyingGlassDuotone = glyph("file-magnifying-glass");
export const PiCalendarCheckDuotone = glyph("calendar-check");
export const PiWarningDuotone = glyph("info-circle");
export const PiPencilSimpleLineDuotone = glyph("pencil-line-1");
export const PiNotePencilDuotone = glyph("note-pencil");
export const PiPlusSquareDuotone = glyph("plus");
export const PiListPlusDuotone = glyph("plus-circle");
export const PiFilmScriptDuotone = glyph("document-fold");
export const PiStackPlusDuotone = glyph("plus-circle");
export const PiListMagnifyingGlassDuotone = glyph("file-magnifying-glass");
export const PiGearDuotone = glyph("gear-1");
export const PiUserGearDuotone = glyph("user");
export const PiCurrencyCircleDollarDuotone = glyph("paper-money");
export const PiNewspaperDuotone = glyph("newspaper-1");
export const PiHeadsetDuotone = glyph("headset-1");
export const PiQuotesDuotone = glyph("quotes");
export const PiTextIndentDuotone = glyph("text-indent");
export const PiCursorClickDuotone = glyph("mouse");
export const PiGridFourDuotone = glyph("grid-four");
export const PiTextAaDuotone = glyph("text-a");
export const PiHandWithdrawDuotone = glyph("hand");
export const PiSpinnerGapDuotone = glyph("arrow-repeat-clockwise-1");
export const PiBoneDuotone = glyph("bone");
export const PiSpinnerBallDuotone = glyph("arrow-repeat-clockwise-2");
export const PiBreadDuotone = glyph("bread-toast");
export const PiMedalDuotone = glyph("medal");
export const PiCardsDuotone = glyph("credit-card");
export const PiTableDuotone = glyph("table");
export const PiTagDuotone = glyph("price-tag");
export const PiClockCountdownDuotone = glyph("clock");
export const PiChatCenteredDuotone = glyph("chat");
export const PiCheckSquareDuotone = glyph("check");
export const PiClipboardTextDuotone = glyph("clipboard");
export const PiRowsDuotone = glyph("list-three-bullet");
export const PiRowsPlusBottomDuotone = glyph("list-three-square");
export const PiRadioButtonDuotone = glyph("shape-circle");
export const PiChartDonutDuotone = glyph("chart-donut-1");
export const PiListChecksBold = glyph("list-three-check");
export const PiToggleRightDuotone = glyph("toggle-right");
export const PiClockAfternoonDuotone = glyph("clock");
export const PiUploadDuotone = glyph("arrow-upload");
export const PiCaretCircleDownDuotone = glyph("chevron-down-circle");
export const PiListDuotone = glyph("list-three-bullet");
export const PiCodeSimpleDuotone = glyph("keyboard-1");
export const PiFootprintsDuotone = glyph("foot");
export const PiBrowsersDuotone = glyph("browser");
export const PiChartLineUpDuotone = glyph("chart-trend-up");
export const PiMapTrifoldDuotone = glyph("map-trifold");
export const PiBookDuotone = glyph("book-closed");
export const PiShareNetworkDuotone = glyph("share-1");
export const PiToolboxDuotone = glyph("briefcase-1");
export const PiCodeDuotone = glyph("keyboard-2");
export const PiPasswordDuotone = glyph("lock-1");
export const PiDotsThreeCircleDuotone = glyph("slider-dot-three-horizontal");
export const PiCircleHalfTiltDuotone = glyph("shape-circle-half");
export const PiHouseLineDuotone = glyph("building-1");
export const PiSquareSplitHorizontalDuotone = glyph("table");
export const TbEye = glyph("eye");
export const TbPencil = glyph("pencil-1");
export const TbUserPlus = glyph("user-plus");
export const TbUser = glyph("user");
export const TbTag = glyph("price-tag");
export const TbFileText = glyph("document-fold");
export const TbRefresh = glyph("arrow-rotate-clockwise-1");
export const TbLogin = glyph("arrow-sign-in-1");
export const TbCreditCard = glyph("credit-card");
export const TbReceipt = glyph("bill");
export const TbMessage = glyph("chat");
export const TbShield = glyph("shield");
export const PiUserDuotone = glyph("user");
export const PiSignOutDuotone = glyph("arrow-sign-out-1");
export const TbCheck = glyph("check");
export const HiOutlineArrowSmLeft = glyph("arrow-left");
export const HiOutlineArrowSmRight = glyph("arrow-right");
export const HiOutlineSearch = glyph("file-magnifying-glass");
export const PiMagnifyingGlassDuotone = glyph("file-magnifying-glass");
export const PiBellDuotone = glyph("bell-1");
export const HiOutlineClipboardCheck = glyph("clipboard");
export const HiOutlineBan = glyph("banana");
export const HiOutlineMailOpen = glyph("mailbox");
export const TbCircle = glyph("shape-circle");
export const TbBuildingStore = glyph("storefront-1");
export const TbUserOff = glyph("user");
export const TbQrcode = glyph("qr-code");
export const TbDoorEnter = glyph("door");
export const TbArrowLeft = glyph("arrow-left");
export const TbClock = glyph("clock");
export const TbBan = glyph("banana");
export const TbCloudDownload = glyph("cloud-download-1");
export const TbMap = glyph("map-trifold");
export const UploadCloud = glyph("cloud-upload-1");
export const CheckCircle2 = glyph("check-circle");
export const X = glyph("close-x");
export const FileIcon = glyph("file-1");
export const TbTools = glyph("briefcase-2");
export const TbFile = glyph("file-1");
export const TbCalendarRepeat = glyph("calendar-2");
export const HiOutlineEyeOff = glyph("eye-slash");
export const HiOutlineEye = glyph("eye");
export const HiOutlineMenuAlt2 = glyph("menu-left");
export const HiOutlineMenu = glyph("menu-right");
export const HiArrowUp = glyph("arrow-up");
export const HiArrowDown = glyph("arrow-down");
export const FiArrowRight = glyph("arrow-right");
export const FiCalendar = glyph("calendar-1");
export const FiUsers = glyph("users-two");
export const FiClipboard = glyph("clipboard");
export const FiClock = glyph("clock");
export const FiActivity = glyph("heart-ecg");
export const FiMapPin = glyph("map-pin-1");
export const FiUser = glyph("user");
export const FiAward = glyph("medal");
export const FiHeart = glyph("heart");
export const FiChevronLeft = glyph("chevron-fat-left");
export const FiSmartphone = glyph("mobile");
export const FiAlertCircle = glyph("info-circle");
export const FiSearch = glyph("file-magnifying-glass");
export const FiArrowLeft = glyph("arrow-left");
export const FiSliders = glyph("slider-line-three-horizontal");
export const FiX = glyph("close-x");
export const FiArrowUpLeft = glyph("arrow-up-left-circle");
export const FiShare2 = glyph("share-2");
export const FiLayers = glyph("box-cube");
export const FiPhone = glyph("telephone-1");
export const FiGrid = glyph("grid-four");
export const FiCompass = glyph("compass");
