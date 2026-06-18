const Moral = {
    score: 0,
    devourerCount: 0,
    restorerCount: 0,

    init() {
        this.score = 0;
        this.devourerCount = 0;
        this.restorerCount = 0;
    },

    addDevourer() {
        this.score -= 1;
        this.devourerCount++;
    },

    addRestorer() {
        this.score += 1;
        this.restorerCount++;
    },

    getPath() {
        if (this.score < 0) return 'devourer';
        if (this.score > 0) return 'restorer';
        return 'neutral';
    },

    getStrength() {
        return Math.abs(this.score);
    },

    // Get atmospheric tint based on moral state
    getAtmosphereTint() {
        const path = this.getPath();
        const strength = Math.min(this.getStrength() / 3, 1); // Max out at 3 choices

        if (path === 'devourer') {
            return { r: 80, g: 20, b: 40, a: strength * 0.08 };
        }
        if (path === 'restorer') {
            return { r: 40, g: 60, b: 100, a: strength * 0.06 };
        }
        return null;
    }
};
