"use strict";

var GherkinMode = require("./gherkin").Mode;
var assert = require("../test/assertions");

module.exports = {
    setUp : function() {
        this.mode = new GherkinMode();
    },

    "test: indents after Rule, Example, Scenario Template and Scenarios" : function() {
        var mode = this.mode;
        var lines = [
            "  Rule: Withdrawals", "  Example: Balance is sufficient",
            "  Scenario Template: Several balances", "  Scenarios:"
        ];
        lines.forEach(function(line) {
            assert.equal("    ", mode.getNextLineIndent("start", line, "  "), line);
        });
    },

    "test: preserves indentation for other lines, comments and docstrings" : function() {
        var mode = this.mode;
        assert.equal("  ", mode.getNextLineIndent("start", "  Rule without a separator", "  "));
        assert.equal("  ", mode.getNextLineIndent("start", "  Rule: # comment", "  "));
        assert.equal("  ", mode.getNextLineIndent("qqstring3", "  Rule: inside a docstring", "  "));
        var tokens = mode.getTokenizer().getLineTokens('  "Rule: quoted text"', "start").tokens;
        assert.equal(false, tokens.some(function(token) {
            return token.type == "keyword";
        }));
    }
};

require("../test/run")(module);
