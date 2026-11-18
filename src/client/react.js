/**
 * The single React boundary of the client bundle.
 *
 * Every UI module imports its hooks and `h` from here, so the platform module
 * request (`react`) stays in one place and the built bundle has exactly one
 * external dependency.
 */
import * as React from "react";

export const h = React.createElement;
export const {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} = React;
