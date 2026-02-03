import { Controller, Get } from '@nestjs/common';

@Controller({
  path: 'location',
  version: '1',
})
export class LocationController {
  @Get('tree')
  getPsgcTree() {
    // Load PSGC2 tree structure directly from JSON to avoid fs relative path issues in the library

    const tree = require('psgc2/tree.json');
    return tree;
  }
}
