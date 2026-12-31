"use strict";

var GherkinMode = require("./gherkin").Mode;
var assert = require("../test/assertions");

module.exports = {
    setUp : function() {
        this.mode = new GherkinMode();
    },

    "test: highlights section keywords and their synonyms" : function() {
        var labels = [
            "Feature", "Rule", "Background", "Scenario", "Scenario Outline",
            "Scenario Template", "Example", "Examples", "Scenarios"
        ];
        var tokenizer = this.mode.getTokenizer();
        labels.forEach(function(label) {
            var tokens = tokenizer.getLineTokens("  " + label + ": description", "start").tokens;
            assert.equal("keyword", tokens[1] && tokens[1].type, label);
            assert.equal(label + ":", tokens[1] && tokens[1].value, label);
        });
    },

    "test: indents after section keywords and their synonyms" : function() {
        var mode = this.mode;
        var lines = [
            "  Feature: Account", "  Rule: Withdrawals", "  Background:",
            "  Scenario: Balance is low", "  Scenario Outline: Several balances",
            "  Scenario Template: Several balances", "  Example: Balance is sufficient",
            "  Examples:", "  Scenarios:"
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
