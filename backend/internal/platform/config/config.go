package config

import (
	// "flag"
	"log"
	"os"
	"strings"

	"github.com/knadh/koanf/providers/env/v2"
	"github.com/knadh/koanf/v2"
)

type (
	Env string
)

const (
	EnvLocal Env = "local"
	EnvDev   Env = "dev"
	EnvStage Env = "stage"
	EnvProd  Env = "prod"
)

type Config struct {
	Env                 Env
	Auth                Auth
	ProblemsRegistryURL string
	Database            Database
	Migrations          Migrations
	Redis               Redis
	HTTPPort            uint16
	MQ                  MQ
	ObjectStorage       ObjectStorage
	CDNHost             string
}

type Auth struct {
	JWT struct {
		PrivateKeyPath string
		PublicKeyPath  string
	}
}

type Database struct {
	DSN string
}

type Migrations struct {
	DBDSN string
	Path  string
}

type Redis struct {
	DSN string
}

type MQ struct {
	DSN string
}

type ObjectStorage struct {
	DSN string
}

func Load() Config {
	appenv := Env(os.Getenv("APP_ENV"))
	switch appenv {
	case EnvLocal, EnvDev, EnvStage, EnvProd:
	default:
		appenv = EnvLocal
	}

	k := koanf.New(".")

	err := k.Load(env.Provider(".", env.Opt{
		Prefix: "APP_",
		TransformFunc: func(k, v string) (string, any) {
			k = strings.TrimPrefix(k, "APP_")
			k = strings.ToLower(k)
			k = strings.ReplaceAll(k, "__", ".")
			k = strings.ReplaceAll(k, "_", "")

			if strings.Contains(v, " ") {
				return k, strings.Split(v, " ")
			}

			return k, v
		},
	}), nil)
	if err != nil {
		log.Fatal(err.Error())
	}

	cfg := Config{Env: appenv}

	if err := k.Unmarshal("", &cfg); err != nil {
		log.Fatal(err.Error())
	}

	for _, e := range os.Environ() {
		pair := strings.SplitN(e, "=", 2)
		log.Printf("%s=%s", pair[0], pair[1])
	}
	log.Printf("%#v", cfg)

	return cfg
}
