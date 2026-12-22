<template>
  <div class="login-page">
    <header class="login-topbar">
      <img :src="contact.logo" alt="医院标识" />
    </header>

    <main
      class="login-stage"
      :class="{ 'no-photo': !contact.background }"
      :style="stageStyle"
    >
      <el-form
        ref="form"
        size="large"
        :model="form"
        :rules="rules"
        class="login-card"
        @submit.native.prevent
        @keyup.enter.native="submit"
      >
        <div class="login-card-head">
          <div class="login-brand">
            <img v-if="seal" :src="seal" alt="院徽" />
            SPD
          </div>
          <h1 class="login-heading">医疗机构医疗器械供应链管理系统</h1>
        </div>

        <el-form-item prop="username">
          <el-input
            clearable
            autocomplete="username"
            v-model="form.username"
            aria-label="账号"
            placeholder="账号"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            show-password
            autocomplete="new-password"
            v-model="form.password"
            aria-label="密码"
            placeholder="密码"
          />
        </el-form-item>
        <el-form-item prop="code">
          <div class="login-input-group">
            <el-input
              clearable
              v-model="form.code"
              aria-label="验证码"
              placeholder="验证码"
            />
            <button
              type="button"
              class="login-captcha"
              title="点击刷新验证码"
              aria-label="刷新验证码"
              :disabled="captchaLoading"
              @keyup.enter.stop
              @click="changeCaptcha"
            >
              <img v-if="captcha" :src="captcha" alt="验证码" />
              <span v-else>{{ captchaLoading ? '加载中…' : '点击刷新' }}</span>
            </button>
          </div>
        </el-form-item>
        <div class="login-assist">
          <el-checkbox v-model="form.remember">记住密码</el-checkbox>
          <el-link type="primary" :underline="false" @click="onForget">
            忘记密码
          </el-link>
        </div>
        <el-button
          size="large"
          type="primary"
          class="login-btn"
          :loading="loading"
          @click="submit"
        >
          {{ loading ? $t('login.loading') : '登录' }}
        </el-button>

        <div class="login-meta">
          <img :src="sphLogo" alt="上海医药" />
          <span>软件版权：{{ contact.copyright }}&emsp;版本：{{ contact.version }}</span>
        </div>
      </el-form>
    </main>

    <footer class="login-footer">
      <span :title="phoneText">{{ phoneText }}</span>
      <span :title="addressText">{{ addressText }}</span>
    </footer>
  </div>
</template>

<script>
import CryptoJS from 'crypto-js';
import { getToken } from '@/utils/token-util';
import { login, getCaptcha, getSTORAGE, getLoginPageContact } from '@/api/login';
import { getHospitalSeal } from '@/config/setting';
import sphLogoImg from '@/assets/login/logoSph.png';
import { getLoginPageConfig } from '@/config/login-page';

const loginPageStatic = getLoginPageConfig();

export default {
  // eslint-disable-next-line vue/multi-word-component-names
  name: 'Login',
  data() {
    return {
      loading: false,
      form: {
        username: '',
        password: '',
        remember: true,
        code: ''
      },
      captcha: '',
      contact: loginPageStatic,
      sphLogo: sphLogoImg,
      seal: getHospitalSeal(),
      captchaLoading: false
    };
  },
  computed: {
    rules() {
      return {
        username: [
          {
            required: true,
            message: this.$t('login.username'),
            type: 'string',
            trigger: 'blur'
          }
        ],
        password: [
          {
            required: true,
            message: this.$t('login.password'),
            type: 'string',
            trigger: 'blur'
          }
        ],
        code: [
          {
            required: true,
            message: this.$t('login.code'),
            type: 'string',
            trigger: 'blur'
          }
        ]
      };
    },
    stageStyle() {
      const { background, preview, backgroundPosition } = this.contact;
      if (!background) return {};
      // 缩略图内联在登录模块中，和主图使用相同裁切，主图未下载或失败时仍可显示。
      const layers = [
        'linear-gradient(100deg, rgba(13,43,82,.025) 25%, rgba(13,43,82,.22) 95%)',
        `url("${background}")`
      ];
      if (preview) layers.push(`url("${preview}")`);
      return {
        backgroundImage: layers.join(', '),
        backgroundPosition
      };
    },
    phoneText() {
      return `SPD运营服务中心服务电话：${this.contact.phone || '—'}`;
    },
    addressText() {
      return `SPD运营服务中心地址：${this.contact.address || '—'}`;
    }
  },
  created() {
    document.body.classList.add('spd-login-body');
    this.loadContactFromConfig();
    this.form.username =
      localStorage.username != undefined
        ? this.Decrypt(localStorage.username)
        : '';
    this.form.password =
      localStorage.password != undefined
        ? this.Decrypt(localStorage.password)
        : '';

    if (getToken()) {
      this.goHome();
    } else {
      this.changeCaptcha();
    }
  },
  beforeDestroy() {
    document.body.classList.remove('spd-login-body');
  },
  methods: {
    loadContactFromConfig() {
      getLoginPageContact()
        .then((res) => {
          const phone =
            res && res.phone != null ? String(res.phone).trim() : '';
          const address =
            res && res.address != null ? String(res.address).trim() : '';
          // CONFIG 有值优先；未配置时保留 login-page.js 兜底
          this.contact = {
            ...this.contact,
            phone: phone || this.contact.phone || '',
            address: address || this.contact.address || ''
          };
        })
        .catch(() => {});
    },
    onForget() {
      const phone = (this.contact.phone || '').trim();
      const tip = phone
        ? `请联系SPD运营服务中心重置密码，服务电话：${phone}`
        : '请联系SPD运营服务中心重置密码';
      this.$message.info(tip);
    },
    submit() {
      if (this.loading) return;
      this.$refs.form.validate((valid) => {
        if (!valid) {
          return false;
        }
        this.loading = true;
        var data = this.form;
        var data2 = {
          username: data.username,
          password: data.password,
          code: this.form.code
        };
        login(data2)
          .then((res) => {
            this.$store.commit('user/setLoginInfo', data2);
            if (this.form.remember == true) {
              localStorage.username = this.Encrypt(data.username);
              localStorage.password = this.Encrypt(data.password);
            } else {
              localStorage.removeItem('username');
              localStorage.removeItem('password');
            }
            this.loading = false;
            this.$message.success(res.msg);
            getSTORAGE().then((res) => {
              this.$store.commit('user/setStorage', res.result);
            });
            this.goHome();
          })
          .catch((e) => {
            this.loading = false;
            this.$message.error(e.message || '登录失败');
            this.changeCaptcha();
          });
      });
    },
    goHome() {
      this.$router
        .push(this.$route?.query?.from ?? '/')
        .then(() => {
          location.reload();
        })
        .catch(() => {});
    },
    changeCaptcha() {
      if (this.captchaLoading) return;
      this.captchaLoading = true;
      getCaptcha()
        .then((data) => {
          this.captcha = data.base64;
          this.form.code = data.captchaEnabled ? '' : (data.text || '');
          this.$refs?.form?.clearValidate('code');
        })
        .catch((e) => {
          this.$message.error(e.message);
        })
        .finally(() => {
          this.captchaLoading = false;
        });
    },
    Encrypt(str) {
      var KEY = this.$store.state.user.encrypted.KEY;
      var IV = this.$store.state.user.encrypted.IV;

      var key = CryptoJS.enc.Utf8.parse(KEY);
      var iv = CryptoJS.enc.Utf8.parse(IV);

      var srcs = CryptoJS.enc.Utf8.parse(str);
      var encrypted = CryptoJS.AES.encrypt(srcs, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      });

      return encrypted.ciphertext.toString();
    },
    Decrypt(str) {
      var KEY = this.$store.state.user.encrypted.KEY;
      var IV = this.$store.state.user.encrypted.IV;

      var key = CryptoJS.enc.Utf8.parse(KEY);
      var iv = CryptoJS.enc.Utf8.parse(IV);
      var encryptedHexStr = CryptoJS.enc.Hex.parse(str);
      var srcs = CryptoJS.enc.Base64.stringify(encryptedHexStr);
      var decrypt = CryptoJS.AES.decrypt(srcs, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      });
      var decryptedStr = decrypt.toString(CryptoJS.enc.Utf8);
      return decryptedStr.toString();
    }
  }
};
</script>

<style lang="scss" scoped>
.login-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  color: #162e4a;
  background: #fff;
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
}

.login-topbar,
.login-footer {
  display: flex;
  align-items: center;
  flex: none;
  padding: 0 clamp(18px, 3.6vw, 64px);
}

.login-topbar {
  height: 58px;

  img {
    width: min(280px, 100%);
    height: 44px;
    object-fit: contain;
    object-position: left center;
  }
}

.login-stage {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 16px 9vw 16px 24px;
  overflow: auto;
  background: #b3d6ee center / cover no-repeat;

  &.no-photo {
    justify-content: center;
    padding: 16px;
    background-image:
      radial-gradient(ellipse at 12% 0%, #f5fbff, transparent 65%),
      linear-gradient(125deg, #9cccef, #d8edfc 62%, #aacef2);
  }
}

.login-card {
  flex: none;
  box-sizing: border-box;
  width: 408px;
  max-width: 100%;
  // 空间不足时从顶部开始滚动整张卡片，避免表单首尾被截断。
  margin: auto 0;
  padding: 32px 36px 24px;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 10px 46px rgba(16, 47, 98, .25);

  :deep(.el-form-item) {
    margin-bottom: 22px;
  }

  :deep(.el-form-item__error) {
    padding-top: 3px;
  }

  :deep(.el-input__inner) {
    height: 46px;
    line-height: 46px;
    border-radius: 6px;
    font-size: 15px;

    &::placeholder {
      color: #677b90;
    }
  }

  :deep(.el-input__inner:focus) {
    border-color: #1366c6;
  }
}

.login-card-head {
  margin-bottom: 28px;
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #1364bb;
  font: 800 29px/1.1 Arial, sans-serif;
  letter-spacing: -0.6px;

  img {
    width: 42px;
    height: 42px;
    object-fit: contain;
  }
}

.login-heading {
  margin: 7px 0 0;
  color: #162e4a;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.5;
}

.login-input-group {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 112px;
  gap: 12px;
}

.login-captcha {
  display: block;
  width: 100%;
  height: 46px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  overflow: hidden;
  background: #f3f7fd;
  color: #52657d;
  font-size: 13px;
  cursor: pointer;

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}

.login-assist {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
  font-size: 14px;
  line-height: 1.5;
}

.login-btn {
  display: block;
  width: 100%;
  height: 46px;
  padding: 0;
  border-radius: 6px;
  color: #fff;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 4px;
  background: #1366c6;
  border-color: #1366c6;

  &:hover,
  &:focus {
    background: #0d55ac;
    border-color: #0d55ac;
  }
}

.login-meta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding-top: 22px;
  color: #657487;
  font-size: 12px;
  line-height: 1.4;

  img {
    width: 62px;
    height: 22px;
    object-fit: contain;
  }
}

.login-footer {
  justify-content: space-between;
  gap: 12px;
  height: 46px;
  color: #53677c;
  font-size: 13px;
  line-height: 1.5;

  span {
    min-width: 0;
    max-width: 64%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}

@media (max-height: 680px) {
  .login-topbar {
    height: 44px;

    img {
      height: 36px;
    }
  }

  .login-footer {
    height: 38px;
  }

  .login-stage {
    padding-top: 12px;
    padding-bottom: 12px;
  }

  .login-card {
    padding: 22px 36px 18px;

    :deep(.el-form-item) {
      margin-bottom: 19px;
    }

    :deep(.el-input__inner),
    .login-captcha,
    .login-btn {
      height: 40px;
      line-height: 38px;
    }
  }

  .login-card-head {
    margin-bottom: 18px;
  }

  .login-brand {
    font-size: 24px;

    img {
      width: 32px;
      height: 32px;
    }
  }

  .login-heading {
    margin-top: 4px;
  }

  .login-assist {
    margin-bottom: 14px;
  }

  .login-meta {
    padding-top: 16px;
  }
}

@media (max-width: 720px) {
  .login-stage {
    justify-content: center;
    padding: 16px;
  }

  .login-card {
    padding-left: 22px;
    padding-right: 22px;
  }

  .login-heading {
    font-size: 17px;
  }

  .login-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 0;
    height: auto;
    padding: 6px 14px;

    span {
      max-width: 100%;
    }
  }
}
</style>

<style lang="scss">
/* 后台全局给 body 设了最小宽度，登录页要按窗口宽度排，离开登录页再还原 */
body.spd-login-body {
  min-width: 0 !important;
}
</style>
