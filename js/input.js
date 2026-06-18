const Input = {
    keys: {},

    init() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            e.preventDefault();
        });
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
            e.preventDefault();
        });
    },

    isDown(code) {
        return !!this.keys[code];
    },

    update() {
        // Reserved for future input processing
    }
};

Input.init();
