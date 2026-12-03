/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the "Elastic License
 * 2.0", the "GNU Affero General Public License v3.0 only", and the "Server Side
 * Public License v 1"; you may not use this file except in compliance with, at
 * your election, the "Elastic License 2.0", the "GNU Affero General Public
 * License v3.0 only", or the "Server Side Public License, v 1".
 */

import { httpServerMock, loggingSystemMock } from '@kbn/core/server/mocks';
import {
  logTransformPanelsInError,
  TransformPanelInError,
  TransformPanelsInError,
} from './transform_panels_in_error';

describe('logTransformPanelsInError', () => {
  const request = httpServerMock.createKibanaRequest({
    method: 'post',
    path: '/api/dashboards',
  });

  const validationError = new TransformPanelInError('Validation error: too big', {
    type: 'markdown',
    config: {},
    id: 'panel1',
    kind: 'validation',
  });

  it('logs validation failures at warn, identifying each panel', () => {
    const logger = loggingSystemMock.createLogger();

    logTransformPanelsInError(
      logger,
      request,
      new TransformPanelsInError('Unable to transform 1 panels', [validationError])
    );

    expect(logger.error).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledWith(
      'POST /api/dashboards: Unable to transform 1 panels:\nmarkdown (id panel1): Validation error: too big'
    );
  });

  it('logs at error with the original stack when any panel failed to transform', () => {
    const logger = loggingSystemMock.createLogger();
    const cause = new Error('boom');

    logTransformPanelsInError(
      logger,
      request,
      new TransformPanelsInError('Unable to transform 2 panels', [
        validationError,
        new TransformPanelInError('Transform error: boom', {
          type: 'lens',
          config: {},
          kind: 'transform',
          cause,
        }),
      ])
    );

    expect(logger.warn).not.toHaveBeenCalled();
    const [[message]] = logger.error.mock.calls;
    expect(message).toContain('markdown (id panel1): Validation error: too big');
    expect(message).toContain('lens: Transform error: boom');
    expect(message).toContain(`Caused by lens: ${cause.stack}`);
  });
});
