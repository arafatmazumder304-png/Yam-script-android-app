/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "6306f932be679dca43c0a59eec870ef0"
  }, {
    "url": "pwa-512x512.png",
    "revision": "e56594ee483d58b3833fd2d7a2238bd9"
  }, {
    "url": "pwa-192x192.png",
    "revision": "dd405cea42e2486063c97d73b94fd353"
  }, {
    "url": "index.html",
    "revision": "4074f59a95d6a9d86ff8e94b72db1d62"
  }, {
    "url": "icon.svg",
    "revision": "b6d1e8694b5d5489be8a98944f67620b"
  }, {
    "url": "icon-maskable.svg",
    "revision": "1079663d29693cf07a6567f0cbf2eeb8"
  }, {
    "url": "favicon.ico",
    "revision": "7679bad9cda98fea178581fea4f59b68"
  }, {
    "url": "default_user_pfp.jpeg",
    "revision": "d488db7ff740069e822ed3a4fb737ed7"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "a7e24776beb0964418a9949afc5c2815"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/womens_designer_fashion_1795623237199-Dxg3UpL9.jpg",
    "revision": null
  }, {
    "url": "assets/urban_chunky_sneakers_1795623238200-B-Zo_Zzq.jpg",
    "revision": null
  }, {
    "url": "assets/mens_streetwear_hoodie_1795623236641-D5cLum4a.jpg",
    "revision": null
  }, {
    "url": "assets/luxury_watch_accessories_1795623237867-DBuNZhV1.jpg",
    "revision": null
  }, {
    "url": "assets/index-Ky8d1Itp.js",
    "revision": null
  }, {
    "url": "assets/index-C7EO6uuB.css",
    "revision": null
  }, {
    "url": "assets/fashion_hero_lookbook_1795623236431-BDOifok7.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/images__3__fbab7b00.jpeg",
    "revision": null
  }, {
    "url": "assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128-234903_e8a9ce45.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128-233118_a105597d.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128-231320_7ca625e9.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128-010027_4539bf35.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261128-004316_53941c4a.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261127-235437_3_e46e40b9.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261127-235437_2_35957a4e.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261106-143628_257e6c02.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261106-041042_a5a8c99a.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261104-221316_2_92f6d4ba.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261104-221304_2_0fca490b.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261104-221226_3_ec67d7b4.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261104-220809_2ad9ea5e.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261104-214901_2_c19f6940.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261104-213940_2_a2e9ed5c.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/3000-ic5dn3hnrkz3cdjephwwf.preview-blink.com-1790440131779_e09ca1a9.webp",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "a7e24776beb0964418a9949afc5c2815"
  }, {
    "url": "default_user_pfp.jpeg",
    "revision": "d488db7ff740069e822ed3a4fb737ed7"
  }, {
    "url": "favicon.ico",
    "revision": "7679bad9cda98fea178581fea4f59b68"
  }, {
    "url": "icon.svg",
    "revision": "b6d1e8694b5d5489be8a98944f67620b"
  }, {
    "url": "pwa-192x192.png",
    "revision": "dd405cea42e2486063c97d73b94fd353"
  }, {
    "url": "pwa-512x512.png",
    "revision": "e56594ee483d58b3833fd2d7a2238bd9"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "6306f932be679dca43c0a59eec870ef0"
  }, {
    "url": "manifest.webmanifest",
    "revision": "c20ccb26a597149865691ac3de19195a"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
