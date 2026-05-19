"use strict";

var CACHE = Object.create(null);

function cachedDataFor(key) {
	var item = CACHE[key];
	if (!item || !item.results) {
		return null;
	}
	if (item.expiration === null || item.expiration > Date.now()) {
		return item.results;
	}
	delete item.results;
	delete item.expiration;
	return null;
}

function registerFetch(key, callback) {
	var cachedData = cachedDataFor(key);
	if (cachedData) {
		process.nextTick(function () {
			callback(cachedData.err, cachedData.data);
		});
		return true;
	}

	if (CACHE[key] && CACHE[key].callbacks.length > 0) {
		CACHE[key].callbacks.push(callback);
		return true;
	}

	CACHE[key] = { callbacks: [callback] };
	return false;
}

function completeFetch(key, err, data, timeout) {
	var item = CACHE[key];
	if (!item || item.callbacks.length === 0) {
		throw new Error("completeFetch called without registered callbacks for: " + key);
	}

	item.callbacks.forEach(function (savedCallback) {
		process.nextTick(function () {
			savedCallback(err, data);
		});
	});
	item.callbacks = [];

	if (timeout) {
		item.results = { err: err, data: data };
		item.expiration = timeout > 0 ? Date.now() + timeout : null;
		if (timeout > 0) {
			var expirationTimer = setTimeout(function () {
				if (CACHE[key]) {
					delete CACHE[key].results;
					delete CACHE[key].expiration;
				}
			}, timeout);
			if (expirationTimer.unref) {
				expirationTimer.unref();
			}
		}
	} else {
		delete CACHE[key];
	}
}

module.exports.registerFetch = registerFetch;
module.exports.completeFetch = completeFetch;
