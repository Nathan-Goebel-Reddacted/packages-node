export { default as Modal, openModal, closeModal } from "./components/Modal.js"
export { default as ColorPicker } from "./components/ColorPicker.js"
export { default as ConfirmDeleteButton } from "./components/ConfirmDeleteButton.js"
export { ColorField } from "./components/ColorField.js"
export { Button, type ButtonVariant, type ThemeColorVar } from "./components/Button.js"
export { NavBar } from "./components/NavBar.js"
export { Spinner } from "./components/Spinner.js"
export { Skeleton } from "./components/Skeleton.js"
export { Card } from "./components/Card.js"
export { Stack } from "./components/Stack.js"
export { Badge, type BadgeVariant } from "./components/Badge.js"
export { Tag } from "./components/Tag.js"
export { Tabs } from "./components/Tabs.js"
export { Tooltip } from "./components/Tooltip.js"
export { DropdownMenu } from "./components/DropdownMenu.js"
export { Table, type TableColumn, type SortState } from "./components/Table.js"
export type { TooltipPlacement } from "./tooltip/tooltipEngine.js"
export { Drawer, type DrawerSide, type DrawerMode } from "./components/Drawer.js"
export { openDrawer, closeDrawer, toggleDrawer, useDrawer } from "./components/drawerStore.js"
export { PageStatus } from "./components/PageStatus.js"
export { Pagination } from "./components/Pagination.js"
export { Accordion } from "./components/Accordion.js"
export type { PaginationItem } from "./components/paginationItems.js"

export { ThemeProvider, useTheme } from "./theme/ThemeProvider.js"
export { ThemeSelect } from "./theme/ThemeSelect.js"
export { defaultPalette } from "./theme/palette.js"
export { createLocalThemeStore, createHttpThemeStore, type ThemeStore } from "./theme/store.js"
export { serializeColors, parseColors, isHexColor, randomHex } from "./theme/clipboard.js"
export type { ThemeColors, ThemeDefinition, ThemeCatalog, ThemeDraft } from "./theme/types.js"

export { PopupProvider, type InterceptFetchMode, type ToastGroupConfig } from "./popup/PopupProvider.js"
export { usePopup, type PopupApi, type PushOptions } from "./popup/usePopup.js"
export { PopupHost, type ToastBox } from "./popup/PopupHost.js"
export { createInterceptedFetch, type InterceptorHandlers } from "./popup/fetchInterceptor.js"
export {
  createErrorRules,
  createGraphqlErrorRules,
  defaultMessages,
  type ErrorRules,
  type ErrorRulesOptions,
  type GraphqlError,
  type GraphqlErrorRulesOptions,
  type PopupMessages,
  type FetchErrorReport,
} from "./popup/errorRules.js"

export { fetchJson } from "./net/fetchJson.js"

// Réexportés depuis react-hooks : les appelants n'ont pas à connaître le découpage.
export {
  useDocumentTitle,
  useAsync,
  useElementSize,
  useClickOutside,
  useEscapeKey,
  useFocusTrap,
  useScrollLock,
  useOverlayStack,
} from "@-reddacted-/react-hooks"
export type { AsyncStatus, AsyncStatus as LoadStatus, AsyncResult, ElementSize } from "@-reddacted-/react-hooks"
