"use strict";

var needle = require("needle");

function get(options, callback) {
	var requestOptions = typeof options === "string" ? { url: options } : options;
	var needleOptions = {
		follow_max: 5,
		parse: false
	};

	if (requestOptions.headers) {
		needleOptions.headers = requestOptions.headers;
	}

	needle.get(requestOptions.url, needleOptions, function (error, response, body) {
		callback(error, response, body);
	});
}

module.exports.get = get;
