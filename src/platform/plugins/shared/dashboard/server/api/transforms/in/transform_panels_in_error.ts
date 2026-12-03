/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the "Elastic License
 * 2.0", the "GNU Affero General Public License v3.0 only", and the "Server Side
 * Public License v 1"; you may not use this file except in compliance with, at
 * your election, the "Elastic License 2.0", the "GNU Affero General Public
 * License v3.0 only", or the "Server Side Public License, v 1".
 */

/* eslint-disable max-classes-per-file */

import type { KibanaRequest, Logger } from '@kbn/core/server';
import { logRequest } from '@kbn/as-code-utils';

/**
 * `validation`: the panel config failed its schema, so the request is at fault.
 * `transform`: transforming a config that passed validation failed, so Kibana is at fault.
 */
export type TransformPanelInErrorKind = 'validation' | 'transform';

const describePanel = ({ type, id }: TransformPanelInError): string =>
  id ? `${type} (id ${id})` : type;

/** Formats panel errors one per line, identifying each panel by type and, when known, ID. */
export const formatPanelErrors = (panelErrors: readonly TransformPanelInError[]): string =>
  panelErrors.map((panelError) => `${describePanel(panelError)}: ${panelError.message}`).join('\n');

export class TransformPanelsInError extends Error {
  public readonly panelErrors: TransformPanelInError[];

  constructor(summary: string, panelErrors: TransformPanelInError[]) {
    super(`${summary}:\n${formatPanelErrors(panelErrors)}`);
    this.name = 'TransformPanelsInError';
    this.panelErrors = panelErrors;
  }

  public getCustomResponse() {
    return {
      statusCode: 400,
      bypassErrorFormat: true,
      body: {
        message: 'Bad request',
        panel_errors: this.panelErrors.map((panelError) => ({
          message: panelError.message,
          panel_type: panelError.type,
          panel_config: panelError.config,
        })),
      },
    };
  }
}

export class TransformPanelInError extends Error {
  public readonly type: string;
  public readonly config: object;
  public readonly id?: string;
  public readonly kind: TransformPanelInErrorKind;

  constructor(
    message: string,
    {
      type,
      config,
      id,
      kind,
      cause,
    }: {
      type: string;
      config: object;
      id?: string;
      kind: TransformPanelInErrorKind;
      cause?: unknown;
    }
  ) {
    super(message, { cause });
    this.name = 'TransformPanelInError';
    this.type = type;
    this.config = config;
    this.id = id;
    this.kind = kind;
  }
}

/**
 * Logs a rejected dashboard write. Panels that failed validation are the request's fault and log
 * at warn; panels that passed validation but failed to transform are Kibana bugs and log at error,
 * with the stack of the original transform error.
 */
export const logTransformPanelsInError = (
  logger: Logger,
  req: KibanaRequest,
  { message, panelErrors }: TransformPanelsInError
): void => {
  const transformFailures = panelErrors.filter(({ kind }) => kind === 'transform');
  if (!transformFailures.length) {
    logRequest(logger, req, 'warn', message);
    return;
  }
  const causes = transformFailures.map(
    (panelError) =>
      `Caused by ${describePanel(panelError)}: ${
        panelError.cause instanceof Error
          ? panelError.cause.stack ?? panelError.cause.message
          : String(panelError.cause ?? panelError.message)
      }`
  );
  logRequest(logger, req, 'error', [message, ...causes].join('\n'));
};
