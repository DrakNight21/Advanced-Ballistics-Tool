/* Resemble.js v2.2.4 */
(function(root, factory) {
    if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.resemble = factory();
    }
}(this, function() {
    'use strict';
    
    var pixelTransparency = 1;

    var errorPixelColor = { // Color for mismatched pixels
        red: 255,
        green: 0,
        blue: 255,
        alpha: 255
    };

    var errorPixelTransform = {
        flat: function(d1, d2) {
            return {
                r: errorPixelColor.red,
                g: errorPixelColor.green,
                b: errorPixelColor.blue,
                a: errorPixelColor.alpha
            };
        },
        movement: function(d1, d2) {
            return {
                r: ((d2.r * (errorPixelColor.red / 255)) + errorPixelColor.red) / 2,
                g: ((d2.g * (errorPixelColor.green / 255)) + errorPixelColor.green) / 2,
                b: ((d2.b * (errorPixelColor.blue / 255)) + errorPixelColor.blue) / 2,
                a: d2.a
            };
        }
    };

    var errorType = 'flat';

    function Resemble(fileData) {
        var data = {};
        var images = [];
        var updateCallback = function() {};
        var tolerance = {
            red: 16,
            green: 16,
            blue: 16,
            alpha: 16,
            minBrightness: 16,
            maxBrightness: 240
        };
        var ignoreAntialiasing = false;
        var ignoreColors = false;
        var scaleToSameSize = true;

        function triggerDataUpdate() {
            var len = images.length;
            if (len >= 2) {
                if (images[0].width > images[1].width) {
                   // scale logic would go here
                }
                analyze();
            }
        }

        function analyze() {
            var img1 = images[0];
            var img2 = images[1];
            var data1 = img1.data;
            var data2 = img2.data;
            var img1Width = img1.width;
            var img1Height = img1.height;
            var img2Width = img2.width;
            var img2Height = img2.height;

            // Create a hidden canvas to draw the diff
            var hiddenCanvas = document.createElement('canvas');
            var hiddenContext = hiddenCanvas.getContext('2d');
            var width = Math.max(img1Width, img2Width);
            var height = Math.max(img1Height, img2Height);
            
            hiddenCanvas.width = width;
            hiddenCanvas.height = height;
            
            var imgData = hiddenContext.createImageData(width, height);
            var targetData = imgData.data;
            var mismatchCount = 0;
            
            var time = Date.now();
            var skip;
            
            // Loop through pixels
            for (var offset = 0; offset < data1.length; offset += 4) {
                if (offset >= data2.length) break;

                var r1 = data1[offset];
                var g1 = data1[offset + 1];
                var b1 = data1[offset + 2];
                var a1 = data1[offset + 3];

                var r2 = data2[offset];
                var g2 = data2[offset + 1];
                var b2 = data2[offset + 2];
                var a2 = data2[offset + 3];

                if (r1 === r2 && g1 === g2 && b1 === b2 && a1 === a2) {
                    // Match - make it faded
                    targetData[offset] = r1;
                    targetData[offset + 1] = g1;
                    targetData[offset + 2] = b1;
                    targetData[offset + 3] = a1 * pixelTransparency;
                } else {
                    // Mismatch - use error color
                    mismatchCount++;
                    targetData[offset] = errorPixelColor.red;
                    targetData[offset + 1] = errorPixelColor.green;
                    targetData[offset + 2] = errorPixelColor.blue;
                    targetData[offset + 3] = errorPixelColor.alpha;
                }
            }

            hiddenContext.putImageData(imgData, 0, 0);
            
            data.misMatchPercentage = (mismatchCount / (data1.length / 4) * 100).toFixed(2);
            data.getImageDataUrl = function() {
                return hiddenCanvas.toDataURL();
            };
            
            updateCallback(data);
        }

        function loadImageData(fileData, callback) {
            var fileReader;
            var hiddenImg = new Image();
            
            hiddenImg.onload = function() {
                var hiddenCanvas = document.createElement('canvas');
                var hiddenContext = hiddenCanvas.getContext('2d');
                hiddenCanvas.width = hiddenImg.width;
                hiddenCanvas.height = hiddenImg.height;
                hiddenContext.drawImage(hiddenImg, 0, 0);
                var imageData = hiddenContext.getImageData(0, 0, hiddenImg.width, hiddenImg.height);
                callback(imageData, hiddenImg.width, hiddenImg.height);
            };

            // Handle URL vs File Object
            if (typeof fileData === 'string') {
                hiddenImg.src = fileData;
                hiddenImg.crossOrigin = "Anonymous"; // Fix CORS issues
            } else if (typeof File !== 'undefined' && fileData instanceof File) {
                 fileReader = new FileReader();
                 fileReader.onload = function(event) {
                     hiddenImg.src = event.target.result;
                 };
                 fileReader.readAsDataURL(fileData);
            }
        }

        loadImageData(fileData, function(img, w, h) {
            images.push({ data: img.data, width: w, height: h });
            triggerDataUpdate();
        });

        return {
            compareTo: function(fileData2) {
                loadImageData(fileData2, function(img, w, h) {
                    images.push({ data: img.data, width: w, height: h });
                    triggerDataUpdate();
                });
                return {
                    onComplete: function(callback) {
                        updateCallback = callback;
                    }
                };
            }
        };
    }

    return Resemble;
}));