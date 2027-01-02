"use strict";

var oop = require("../lib/oop");
var TextMode = require("./text").Mode;
var BloodHighlightRules = require("./blood_highlight_rules").BloodHighlightRules;
var FoldMode = require("./folding/cstyle").FoldMode;

var Mode = function() {
    this.HighlightRules = BloodHighlightRules;
    this.foldingRules = new FoldMode();
    this.$behaviour = this.$defaultBehaviour;
};
oop.inherits(Mode, TextMode);

(function() {
    this.lineCommentStart = "//";
    this.$id = "ace/mode/blood";
}).call(Mode.prototype);

exports.Mode = Mode;
