#!/usr/bin/env node

/**
 * Build script for Tabula Rasa multi-platform extension
 * 
 * Generates platform-specific builds from unified source code.
 */

const fs = require('fs');
const path = require('path');

const VERSION = '1.2.0';
const SRC_DIR = path.join(__dirname, 'src');
const PLATFORMS_DIR = path.join(__dirname, 'platforms');
const BUILD_DIR = path.join(__dirname, 'build');

// Clean and create build directories
function cleanBuildDirs() {
  const firefoxBuild = path.join(BUILD_DIR, 'firefox');
  const chromeBuild = path.join(BUILD_DIR, 'chrome');
  
  // Remove existing build directories
  if (fs.existsSync(firefoxBuild)) {
    fs.rmSync(firefoxBuild, { recursive: true, force: true, maxRetries: 3 });
  }
  if (fs.existsSync(chromeBuild)) {
    fs.rmSync(chromeBuild, { recursive: true, force: true, maxRetries: 3 });
  }
  
  // Create fresh build directories
  fs.mkdirSync(firefoxBuild, { recursive: true });
  fs.mkdirSync(chromeBuild, { recursive: true });
  
  console.log('✓ Cleaned build directories');
}

// Copy directory recursively
function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    console.warn(`Warning: Source directory ${src} does not exist`);
    return;
  }
  
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Copy file
function copyFile(src, dest) {
  if (!fs.existsSync(src)) {
    console.warn(`Warning: Source file ${src} does not exist`);
    return;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

// Build Firefox
function buildFirefox() {
  const firefoxBuild = path.join(BUILD_DIR, 'firefox');
  const firefoxPlatform = path.join(PLATFORMS_DIR, 'firefox');
  
  // Copy all source files
  copyDir(SRC_DIR, firefoxBuild);
  
  // Copy platform-specific files (overwrites any conflicts)
  if (fs.existsSync(firefoxPlatform)) {
    const platformFiles = fs.readdirSync(firefoxPlatform);
    for (const file of platformFiles) {
      const srcPath = path.join(firefoxPlatform, file);
      const destPath = path.join(firefoxBuild, file);
      if (fs.statSync(srcPath).isFile()) {
        copyFile(srcPath, destPath);
      } else {
        copyDir(srcPath, destPath);
      }
    }
  }
  
  console.log('✓ Built Firefox extension');
}

// Build Chrome
function buildChrome() {
  const chromeBuild = path.join(BUILD_DIR, 'chrome');
  const chromePlatform = path.join(PLATFORMS_DIR, 'chrome');
  
  // Copy all source files
  copyDir(SRC_DIR, chromeBuild);
  
  // Copy platform-specific files (overwrites any conflicts)
  if (fs.existsSync(chromePlatform)) {
    const platformFiles = fs.readdirSync(chromePlatform);
    for (const file of platformFiles) {
      const srcPath = path.join(chromePlatform, file);
      const destPath = path.join(chromeBuild, file);
      if (fs.statSync(srcPath).isFile()) {
        copyFile(srcPath, destPath);
      } else {
        copyDir(srcPath, destPath);
      }
    }
  }
  
  // Ensure browser-polyfill.js exists
  const polyfillPath = path.join(chromeBuild, 'browser-polyfill.js');
  if (!fs.existsSync(polyfillPath)) {
    console.error('Error: browser-polyfill.js not found in Chrome build');
    process.exit(1);
  }
  
  console.log('✓ Built Chrome extension');
}

// Main build function
function build() {
  console.log(`Building Tabula Rasa v${VERSION}...\n`);
  
  cleanBuildDirs();
  buildFirefox();
  buildChrome();
  
  console.log(`\n✓ Build complete!`);
  console.log(`  Firefox: ${path.join(BUILD_DIR, 'firefox')}`);
  console.log(`  Chrome:  ${path.join(BUILD_DIR, 'chrome')}`);
}

// Run build
build();

